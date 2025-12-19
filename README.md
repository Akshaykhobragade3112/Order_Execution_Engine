# Order Execution Engine :
## Overview

This project implements a market order execution engine with DEX routing and real-time WebSocket status updates, using a mock implementation for DEX execution.
The system is designed to demonstrate clean architecture, concurrency handling, retries, and real-time order lifecycle tracking.

## Why Market Orders?

Market orders were chosen because they:  
* Execute immediately at the best available price  
* Avoid complexity of price monitoring or event trigger  
* Clearly demonstrate routing, execution flow, and WebSocket updates

### Extensibility:

* Limit Orders can be added by introducing a price watcher before enqueueing execution.  
* Sniper Orders can be supported by listening to token launch/migration events and triggering the same execution pipeline.

## High-Level Architecture
```
Client
  ├── POST /api/orders/execute
  │       └── Order validated & persisted (PostgreSQL)
  │       └── Job enqueued (BullMQ)
  │
  └── WebSocket /api/orders/execute?orderId=...
          └── Live status updates (Redis-backed)
```

## Tech Stack

* Node.js + TypeScript  
* Fastify (HTTP + WebSocket)  
* BullMQ + Redis (queue, retries, active state)  
* PostgreSQL (order history)  
* Mock DEX Router (Raydium + Meteora simulation)

## Order Execution Flow
### 1. Order Submission
```
POST /api/orders/execute
```

* Validates payload  
* Creates order in PostgreSQL  
* Enqueues job in BullMQ  
* Returns orderId and WebSocket URL

### 2. WebSocket Status Updates

WebSocket streams the order lifecycle:
```
pending    → Order queued
routing    → Comparing DEX prices
building   → Building transaction
submitted  → Swap submitted
confirmed  → Execution successful
failed     → After retries exhausted
```

Late WebSocket connections replay the latest known state from Redis.

## DEX Routing (Mock Implementation)

The engine simulates querying Raydium and Meteora:

* Both DEXs return quotes with small random price variance  
* Best price is selected automatically  
* Routing decision is logged and included in execution result

Example mock behavior:  
* Raydium: ~2–4% variance  
* Meteora: ~3–5% variance  
* Execution delay: ~2–3 seconds

## Concurrency, Retries & Failure Handling
### Queue Processing

* BullMQ manages order execution  
* Concurrency: up to 10 orders in parallel  
* Handles ≥100 orders/min

### Retry Strategy

* Max attempts: 3  
* Backoff: exponential (1s → 2s → 4s)
  
### Failure Handling

 After retries are exhausted:

* Order marked as failed in PostgreSQL

* Failure reason persisted

* WebSocket emits failed status

## Data Storage Strategy
### PostgreSQL

1. Persistent order history  
2. Stores:  
* status  
* selected DEX  
* executed price  
* transaction hash  
* error (if failed)

### Redis

1. Active order state (order:active:<orderId>)  
2. Used for:  
* WebSocket replay  
* Real-time state propagation  
3. TTL-based cleanup (no manual deletion)

## API Reference
### Create Order
```
POST /api/orders/execute
```

Body
```
{
  "tokenIn": "SOL",
  "tokenOut": "USDC",
  "amount": 1,
  "slippage": 1
}
```  

Response
```
{
  "orderId": "uuid",
  "status": "pending",
  "ws": "/api/orders/execute?orderId=uuid"
}
```

### WebSocket
```
ws://localhost:4000/api/orders/execute?orderId=<orderId>
```

Example Message
```
{
  "orderId": "uuid",
  "status": "confirmed",
  "timestamp": "...",
  "data": {
    "dex": "meteora",
    "executedPrice": 23.54,
    "txHash": "0xMOCK_..."
  }
}
```

### Tests

The project includes 10+ unit and integration tests covering:

* DEX routing logic  
* API validation  
* Queue configuration & retry behavior  
* WebSocket lifecycle (early + late connections)

### Run Tests
```
npm test
```

## Local Setup
### Prerequisites

* Node.js 18+  
* Docker  
* Redis (Docker)  
* PostgreSQL (Docker)

### Start Redis
```
docker run -d -p 6379:6379 redis:7
```

### Start PostgreSQL
```
docker run -d -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=order_engine \
  postgres:15
```

### Install & Run
```
npm install
npx tsx src/worker.ts
npx tsx src/index.ts
```
