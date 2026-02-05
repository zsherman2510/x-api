# X API Service (personal account)

Small Node + TypeScript API for creating posts, replies, and threads.

## Setup

```bash
cd /Users/zavionsherman/Desktop/TradingBot/x-api
cp .env.example .env
# Fill in your OAuth 1.0a keys in .env
npm install
```

## Run

```bash
npm run dev
```

## Endpoints

- `POST /posts` → create a post
  ```json
  { "text": "hello world" }
  ```

- `POST /replies` → reply to a post
  ```json
  { "text": "nice thread", "inReplyToTweetId": "1234567890" }
  ```

- `POST /tweet` → create a post or reply (single endpoint)
  ```json
  { "text": "hello" }
  ```
  ```json
  { "text": "reply", "inReplyToTweetId": "1234567890" }
  ```

- `POST /thread` → create a thread (optionally replying to an existing tweet)
  ```json
  {
    "replyToTweetId": "1234567890",
    "tweets": [
      { "text": "first" },
      { "text": "second" },
      { "text": "third" }
    ]
  }
  ```

## Notes

- Posting and replying requires **user-context auth** (OAuth 1.0a user keys).
- Bearer tokens alone cannot create posts.
- Rate limit: 30 requests per 15 minutes per IP (adjust in `src/server.ts`).
- Validation: text is trimmed and capped at 280 chars.
