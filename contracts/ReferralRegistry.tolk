// ReferralRegistry.tolk
// Tolk smart contract for managing on-chain referral relationships
// Provides trustless referral tracking and verification

import "@stdlib/tolk-stdlib"

// Storage layout
global var owner: Address;
global var referrals: HashMap<Address, ReferralData>;
global var referrerStats: HashMap<Address, ReferrerStats>;
global var totalReferrals: Int;

struct ReferralData {
    referee: Address;          // The referred user
    referrer: Address;         // Who referred them
    timestamp: Int;            // When referral was registered
    totalEarned: Int;          // Total earned by referrer from this referee
    isActive: Bool;
}

struct ReferrerStats {
    totalReferrals: Int;       // Number of users referred
    totalEarnings: Int;        // Total earnings across all referrals
    isVerified: Bool;          // Verified referrer status
}

// Operation codes
const op::register_referral = 0x10;
const op::record_payment = 0x11;
const op::verify_referrer = 0x12;
const op::get_referral = 0x13;

// Constants
const max_referral_depth = 1;  // Only direct referrals for v1

// Initialize contract
fun constructor(owner_address: Address) {
    owner = owner_address;
    totalReferrals = 0;
}

// Register a new referral relationship
fun registerReferral(
    referee: Address,
    referrer: Address
) -> Bool {
    // Cannot refer yourself
    throw_unless(400, referee != referrer);
    
    // Check if already has a referrer
    val existingReferral = referrals.get(referee);
    if (existingReferral != null) {
        throw_unless(401, !existingReferral.isActive);
    }
    
    val currentTime = now();
    
    // Create referral record
    val referralData = ReferralData {
        referee: referee,
        referrer: referrer,
        timestamp: currentTime,
        totalEarned: 0,
        isActive: true
    };
    
    referrals.set(referee, referralData);
    
    // Update referrer stats
    var stats = referrerStats.get(referrer);
    if (stats == null) {
        stats = ReferrerStats {
            totalReferrals: 0,
            totalEarnings: 0,
            isVerified: false
        };
    }
    
    stats.totalReferrals += 1;
    referrerStats.set(referrer, stats);
    
    totalReferrals += 1;
    
    return true;
}

// Record a payment to referrer (called by SubscriptionVault or other contracts)
fun recordPayment(
    referee: Address,
    amount: Int
) -> Address? {
    val referralData = referrals.get(referee);
    
    if (referralData == null || !referralData.isActive) {
        return null;
    }
    
    // Update referral earnings
    referralData.totalEarned += amount;
    referrals.set(referee, referralData);
    
    // Update referrer stats
    val stats = referrerStats.get(referralData.referrer);
    if (stats != null) {
        stats.totalEarnings += amount;
        referrerStats.set(referralData.referrer, stats);
    }
    
    return referralData.referrer;
}

// Get referrer for a user
fun getReferrer(referee: Address) -> Address? {
    val referralData = referrals.get(referee);
    if (referralData != null && referralData.isActive) {
        return referralData.referrer;
    }
    return null;
}

// Get referral data
fun getReferralData(referee: Address) -> ReferralData? {
    return referrals.get(referee);
}

// Get referrer statistics
fun getReferrerStats(referrer: Address) -> ReferrerStats? {
    return referrerStats.get(referrer);
}

// Verify referrer (owner only)
fun verifyReferrer(referrer: Address) {
    throw_unless(403, msg_sender() == owner);
    
    var stats = referrerStats.get(referrer);
    throw_unless(404, stats != null);
    
    stats.isVerified = true;
    referrerStats.set(referrer, stats);
}

// Deactivate referral relationship
fun deactivateReferral(referee: Address) {
    val referralData = referrals.get(referee);
    throw_unless(404, referralData != null);
    
    val sender = msg_sender();
    throw_unless(403, sender == referee || sender == owner);
    
    referralData.isActive = false;
    referrals.set(referee, referralData);
}

// Main message receiver
@method_id
fun recv_internal(msg_value: Int, in_msg_full: Cell, in_msg_body: Slice) {
    if (in_msg_body.empty()) {
        return;
    }
    
    val op = in_msg_body.load_uint(32);
    val query_id = in_msg_body.load_uint(64);
    
    if (op == op::register_referral) {
        val referee = in_msg_body.load_address();
        val referrer = in_msg_body.load_address();
        
        val success = registerReferral(referee, referrer);
        
        // Send confirmation
        send_raw_message(
            msg_sender(),
            0,
            64
        );
    }
    else if (op == op::record_payment) {
        val referee = in_msg_body.load_address();
        val amount = in_msg_body.load_coins();
        
        val referrer = recordPayment(referee, amount);
        
        // Build response with referrer address if exists
        val response = begin_cell();
        response.store_uint(op::record_payment, 32);
        response.store_uint(query_id, 64);
        if (referrer != null) {
            response.store_bool(true);
            response.store_address(referrer);
        } else {
            response.store_bool(false);
        }
        
        send_raw_message(
            msg_sender(),
            response.end_cell(),
            64
        );
    }
    else if (op == op::verify_referrer) {
        val referrer = in_msg_body.load_address();
        verifyReferrer(referrer);
        
        send_raw_message(
            msg_sender(),
            0,
            64
        );
    }
}

// Getters for external queries
@method_id(get)
fun get_referrer(referee: Address) -> Address? {
    return getReferrer(referee);
}

@method_id(get)
fun get_referral_data(referee: Address) -> (Address?, Int, Int, Bool) {
    val data = getReferralData(referee);
    if (data == null) {
        return (null, 0, 0, false);
    }
    return (data.referrer, data.timestamp, data.totalEarned, data.isActive);
}

@method_id(get)
fun get_referrer_stats(referrer: Address) -> (Int, Int, Bool) {
    val stats = getReferrerStats(referrer);
    if (stats == null) {
        return (0, 0, false);
    }
    return (stats.totalReferrals, stats.totalEarnings, stats.isVerified);
}

@method_id(get)
fun get_total_referrals() -> Int {
    return totalReferrals;
}
