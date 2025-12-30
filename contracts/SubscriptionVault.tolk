// SubscriptionVault.tolk
// Tolk smart contract for managing recurring subscriptions on TON
// Implements pull-style and scheduled payments with active/inactive status

import "@stdlib/tolk-stdlib"

// Storage layout
global var owner: Address;
global var treasury: Address;
global var subscriptions: HashMap<Address, Subscription>;
global var nextSubscriptionId: Int;

struct Subscription {
    id: Int;
    subscriber: Address;
    amount: Int;           // Amount in nanotons
    interval: Int;         // Interval in seconds
    lastPayment: Int;      // Unix timestamp
    nextPayment: Int;      // Unix timestamp
    isActive: Bool;
    totalPaid: Int;
    referrer: Address?;    // Optional referrer for split
    referralShare: Int;    // Percentage (0-100)
}

// Operation codes
const op::create_subscription = 0x1;
const op::process_payment = 0x2;
const op::cancel_subscription = 0x3;
const op::update_status = 0x4;
const op::withdraw = 0x5;

// Constants
const min_ton_for_storage = 50000000;  // 0.05 TON
const max_referral_share = 50;         // 50% max

// Initialize contract
fun constructor(owner_address: Address, treasury_address: Address) {
    owner = owner_address;
    treasury = treasury_address;
    nextSubscriptionId = 0;
}

// Create new subscription
fun createSubscription(
    subscriber: Address,
    amount: Int,
    interval: Int,
    referrer: Address?,
    referralShare: Int
) -> Int {
    // Validate inputs
    throw_unless(400, amount > 0);
    throw_unless(401, interval > 0);
    throw_unless(402, referralShare >= 0 && referralShare <= max_referral_share);
    
    val currentTime = now();
    val subscriptionId = nextSubscriptionId;
    nextSubscriptionId += 1;
    
    val subscription = Subscription {
        id: subscriptionId,
        subscriber: subscriber,
        amount: amount,
        interval: interval,
        lastPayment: currentTime,
        nextPayment: currentTime + interval,
        isActive: true,
        totalPaid: 0,
        referrer: referrer,
        referralShare: referralShare
    };
    
    subscriptions.set(subscriber, subscription);
    
    return subscriptionId;
}

// Process subscription payment (can be called by anyone for pull-based model)
fun processPayment(subscriber: Address) -> Bool {
    val subscription = subscriptions.get(subscriber);
    throw_unless(404, subscription != null);
    
    throw_unless(405, subscription.isActive);
    
    val currentTime = now();
    throw_unless(406, currentTime >= subscription.nextPayment);
    
    // Check subscriber balance
    val subscriberBalance = subscriber.balance;
    if (subscriberBalance < subscription.amount + min_ton_for_storage) {
        // Insufficient balance - mark as inactive instead of failing
        subscription.isActive = false;
        subscriptions.set(subscriber, subscription);
        return false;
    }
    
    // Calculate payment splits
    val totalAmount = subscription.amount;
    var treasuryAmount = totalAmount;
    
    if (subscription.referrer != null && subscription.referralShare > 0) {
        val referralAmount = (totalAmount * subscription.referralShare) / 100;
        treasuryAmount = totalAmount - referralAmount;
        
        // Send to referrer
        send_raw_message(
            subscription.referrer,
            referralAmount,
            1  // Pay transfer fees separately
        );
    }
    
    // Send to treasury
    send_raw_message(
        treasury,
        treasuryAmount,
        1
    );
    
    // Update subscription
    subscription.lastPayment = currentTime;
    subscription.nextPayment = currentTime + subscription.interval;
    subscription.totalPaid += totalAmount;
    subscriptions.set(subscriber, subscription);
    
    return true;
}

// Cancel subscription
fun cancelSubscription(subscriber: Address) {
    val subscription = subscriptions.get(subscriber);
    throw_unless(404, subscription != null);
    
    // Only subscriber or owner can cancel
    val sender = msg_sender();
    throw_unless(403, sender == subscriber || sender == owner);
    
    subscription.isActive = false;
    subscriptions.set(subscriber, subscription);
}

// Reactivate subscription
fun reactivateSubscription(subscriber: Address) {
    val subscription = subscriptions.get(subscriber);
    throw_unless(404, subscription != null);
    throw_unless(403, msg_sender() == subscriber);
    
    subscription.isActive = true;
    subscription.nextPayment = now() + subscription.interval;
    subscriptions.set(subscriber, subscription);
}

// Get subscription details
fun getSubscription(subscriber: Address) -> Subscription? {
    return subscriptions.get(subscriber);
}

// Check if payment is due
fun isPaymentDue(subscriber: Address) -> Bool {
    val subscription = subscriptions.get(subscriber);
    if (subscription == null || !subscription.isActive) {
        return false;
    }
    return now() >= subscription.nextPayment;
}

// Main message receiver
@method_id
fun recv_internal(msg_value: Int, in_msg_full: Cell, in_msg_body: Slice) {
    if (in_msg_body.empty()) {
        return;  // Accept simple transfers
    }
    
    val op = in_msg_body.load_uint(32);
    val query_id = in_msg_body.load_uint(64);
    
    if (op == op::create_subscription) {
        val subscriber = in_msg_body.load_address();
        val amount = in_msg_body.load_coins();
        val interval = in_msg_body.load_uint(32);
        val hasReferrer = in_msg_body.load_bool();
        var referrer: Address? = null;
        var referralShare = 0;
        
        if (hasReferrer) {
            referrer = in_msg_body.load_address();
            referralShare = in_msg_body.load_uint(8);
        }
        
        val subId = createSubscription(subscriber, amount, interval, referrer, referralShare);
        
        // Send confirmation
        send_raw_message(
            msg_sender(),
            0,
            64  // Return remaining value
        );
    }
    else if (op == op::process_payment) {
        val subscriber = in_msg_body.load_address();
        val success = processPayment(subscriber);
        
        // Send result
        send_raw_message(
            msg_sender(),
            0,
            64
        );
    }
    else if (op == op::cancel_subscription) {
        val subscriber = in_msg_body.load_address();
        cancelSubscription(subscriber);
        
        send_raw_message(
            msg_sender(),
            0,
            64
        );
    }
}

// Getters for external queries
@method_id(get)
fun get_subscription_info(subscriber: Address) -> (Int, Int, Int, Bool, Int) {
    val subscription = getSubscription(subscriber);
    throw_unless(404, subscription != null);
    
    return (
        subscription.amount,
        subscription.interval,
        subscription.nextPayment,
        subscription.isActive,
        subscription.totalPaid
    );
}

@method_id(get)
fun get_is_payment_due(subscriber: Address) -> Bool {
    return isPaymentDue(subscriber);
}
