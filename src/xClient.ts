import crypto from "node:crypto";
import axios from "axios";
import OAuth from "oauth-1.0a";

type OAuthToken = { key: string; secret: string };

type XClientConfig = {
  baseUrl: string;
  consumerKey: string;
  consumerSecret: string;
  accessToken: string;
  accessTokenSecret: string;
};

export type CreatePostInput = {
  text: string;
  inReplyToTweetId?: string;
};

export class XClient {
  private readonly baseUrl: string;
  private readonly oauth: OAuth;
  private readonly token: OAuthToken;

  constructor(config: XClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.oauth = new OAuth({
      consumer: { key: config.consumerKey, secret: config.consumerSecret },
      signature_method: "HMAC-SHA1",
      hash_function(baseString, key) {
        return crypto.createHmac("sha1", key).update(baseString).digest("base64");
      },
    });
    this.token = { key: config.accessToken, secret: config.accessTokenSecret };
  }

  async createPost(input: CreatePostInput) {
    const url = `${this.baseUrl}/2/tweets`;
    const body: Record<string, unknown> = { text: input.text };
    if (input.inReplyToTweetId) {
      body.reply = { in_reply_to_tweet_id: input.inReplyToTweetId };
    }

    const auth = this.oauth.toHeader(this.oauth.authorize({ url, method: "POST" }, this.token));

    const response = await axios.post(url, body, {
      headers: {
        ...auth,
        "Content-Type": "application/json",
      },
    });

    return response.data;
  }
}
