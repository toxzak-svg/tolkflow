Project Overview
Project Name: Tolk-Flow: The Recurring Revenue & Viral Attribution Protocol
Category: Dev Tooling / Smart Contract Standards for TON & Telegram Mini Apps

Telegram Mini Apps are being pushed to integrate natively with the TON blockchain, creating strong demand for reusable payment and growth tooling that works inside chat-based experiences. The Tolk-Flow project proposes a minimal but production-oriented smart contract + SDK package that demonstrates how to do recurring on-chain subscriptions and trustless referral payouts using TON’s new Tolk language, which is designed to cut gas costs and improve developer experience compared to legacy FunC

Context
Problem Statement
Telegram Mini Apps have strong user traction, but most rely on either one-off payments or external Web2 processors, because true on-chain recurring billing and affiliate attribution are still painful to implement on TON. Existing solutions tend to be:

Custom FunC contracts that are hard to audit and relatively gas-expensive for recurring actions
Off-chain referral systems, where attribution lives in private databases, so users cannot verify or re-use their referral history across apps
TON has started to document subscription-style flows, but there is no widely adopted, Tolk-based reference implementation that combines recurring payments + on-chain referral splits into a single, reusable standard for Mini Apps.

Proposed Solution
Tolk-Flow is a small, focused protocol + SDK that ships as:

A pair of Tolk smart contracts providing:
A basic “subscription vault” pattern (pull-style or scheduled payments, with an active/inactive status instead of hard failures on insufficient balance)
A simple on-chain referral registry that can atomically split each subscription payment between the Mini App treasury and the referrer.
A lightweight TypeScript helper library exposing a few high-level calls (“create subscription”, “check status”, “register referral”) suitable for direct use in Telegram Mini Apps.
The contracts will be written in Tolk, showcasing the new language’s cost and safety advantages (e.g., reduced gas usage and clearer types), and will be thoroughly documented so other developers can fork or extend them.

References
1. TON-native subscriptions and payments
TON content subscriptions (official docs)
TON’s documentation describes patterns for building on-chain content subscriptions and recurring-style access control, which Tolk-Flow aims to simplify and standardize for Mini Apps.
Link: https://docs.ton.org/v3/documentation/dapps/defi/subscriptions

TON payment processing overview
Official overview of how to accept Toncoin and Jettons in dApps, useful to reference as the lower-level payment layer that Tolk-Flow would build on top of.
Link: https://docs.ton.org/payments/overview

Calypso Pay – TON payment gateway
Calypso provides a gateway to accept TON payments, including recurring-like use cases via email subscriptions, but it is more of a custodial/Web2-style integration than a generalized on-chain standard.
Link: https://www.calypso.finance/coins-tokens/ton-payments
Link: https://nowpayments.io/blog/ton-email-subscriptions

TON Payment Network (GitHub)
An open-source payment network implementation focused on fast and low-cost TON payments and microtransactions, showing interest in recurring and streaming-like payments on TON.
Link: https://github.com/xssnick/ton-payment-network

2. On-chain referrals and fee sharing
STON.fi referral fees
STON.fi documents a DEX-specific on-chain referral model where referrers earn a share of swap fees, which demonstrates that revenue sharing and referral incentives are valuable on TON but currently app-specific rather than a shared standard.
Link: https://docs.ston.fi/developer-section/omniston/referral-fees
3. Cross-chain analogues for subscriptions / streaming
Unlock Protocol (EVM)
Unlock provides membership and subscription-style access control using NFTs on EVM chains, and is a strong analogue for the type of recurring access primitive Tolk-Flow would bring natively to TON.
Link: https://unlock-protocol.com

Superfluid-style money streaming
Superfluid is a well-known protocol for token streaming and continuous payments, and recent market listings of the SUP token alongside TON show ecosystem interest in streaming payments, even if not yet deployed natively on TON.
Example reference: https://www.gate.com/news/detail/16008843

4. TON ecosystem and developer context
Web3 services on TON
TON’s Web3 services overview page lists core infrastructure and services that Tolk-Flow would complement as a higher-level DevTool, especially around payments and dApp building blocks.
Link: https://docs.ton.org/foundations/services

TON entrepreneurial and Mini App context
Articles aimed at entrepreneurs and Mini App builders on TON highlight growing interest in smart contracts and monetization tools, supporting the need for reusable subscription and referral primitives.
Example: https://evacodes.com/blog/ton-for-entrepreneurs-create-smart-contracts-and-mini-apps