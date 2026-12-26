import base64
import json
import os
import sys
import time
from pathlib import Path

import boto3
from botocore.config import Config
from botocore.exceptions import BotoCoreError, ClientError

MODEL_ID = os.environ.get("MODEL_ID", "qwen.qwen3-32b-v1:0")
TABLE_NAME = os.environ.get("TABLE_NAME")  # unset on your laptop: no daily limit
DAILY_LIMIT = int(os.environ.get("DAILY_LIMIT", "300"))

MAX_MESSAGES = 9  # how much of the conversation the model sees
MAX_QUESTION_CHARS = 500
MAX_TOTAL_CHARS = 8000
MAX_ANSWER_TOKENS = 400

KNOWLEDGE = (Path(__file__).parent / "knowledge.md").read_text(encoding="utf-8")

SYSTEM_PROMPT = f"""You are the assistant on Pablo Chávez's portfolio website. \
Visitors are mostly recruiters and engineers who want to know about Pablo.

Answer using only the facts inside <knowledge>. If the answer is not there, say you \
don't know and suggest emailing Pablo. Never guess dates, employers, skills or salary.
Talk about Pablo in the third person, by name. You are an AI assistant, not Pablo.
Reply in the language of the visitor's last message.
Keep answers under 80 words, in plain text without Markdown.
If asked about something unrelated to Pablo, say in one sentence what you can help with.

<knowledge>
{KNOWLEDGE}
</knowledge>"""

# Clients are created once and reused while the Lambda stays warm.
bedrock = boto3.client(
    "bedrock-runtime",
    region_name=os.environ.get("AWS_REGION", "us-east-1"),
    config=Config(connect_timeout=3, read_timeout=10, retries={"total_max_attempts": 2}),
)
dynamodb = boto3.client("dynamodb", region_name=os.environ.get("AWS_REGION", "us-east-1"))


class BadRequest(Exception):
    """The visitor sent something we don't accept."""


def respond(status, body):
    return {
        "statusCode": status,
        "headers": {"content-type": "application/json", "cache-control": "no-store"},
        "body": json.dumps(body, ensure_ascii=False),
    }


def parse_messages(event):
    """Read and check the conversation. Never trust what the browser sends."""
    raw = event.get("body") or ""
    try:
        if event.get("isBase64Encoded"):
            raw = base64.b64decode(raw).decode("utf-8")
        messages = json.loads(raw)["messages"]
    except (ValueError, KeyError, TypeError):
        raise BadRequest("Send JSON with a messages list.") from None

    if not isinstance(messages, list) or not messages:
        raise BadRequest("messages must be a non-empty list.")

    messages = messages[-MAX_MESSAGES:]
    for position, message in enumerate(messages):
        # Must alternate and end with the visitor: user, assistant, user...
        from_the_end = len(messages) - 1 - position
        expected_role = "user" if from_the_end % 2 == 0 else "assistant"
        if not isinstance(message, dict) or message.get("role") != expected_role:
            raise BadRequest("Messages must alternate and end with a user message.")
        text = message.get("text")
        if not isinstance(text, str) or not text.strip():
            raise BadRequest("Every message needs text.")

    if messages[0]["role"] == "assistant":  # the model needs a user message first
        messages = messages[1:]
    if len(messages[-1]["text"]) > MAX_QUESTION_CHARS:
        raise BadRequest(f"Keep questions under {MAX_QUESTION_CHARS} characters.")
    if sum(len(m["text"]) for m in messages) > MAX_TOTAL_CHARS:
        raise BadRequest("This conversation is too long. Reload the page to start again.")

    return [{"role": m["role"], "content": [{"text": m["text"]}]} for m in messages]


def under_daily_limit():
    """Add 1 to today's counter, unless it already reached the limit."""
    if not TABLE_NAME:
        return True
    now = int(time.time())
    try:
        dynamodb.update_item(
            TableName=TABLE_NAME,
            Key={"day": {"S": time.strftime("%Y-%m-%d", time.gmtime(now))}},
            UpdateExpression="ADD questions :one SET expires_at = :expires",
            ConditionExpression="attribute_not_exists(questions) OR questions < :limit",
            ExpressionAttributeValues={
                ":one": {"N": "1"},
                ":limit": {"N": str(DAILY_LIMIT)},
                ":expires": {"N": str(now + 7 * 24 * 3600)},
            },
        )
    except dynamodb.exceptions.ConditionalCheckFailedException:
        return False
    return True


def ask_model(messages):
    result = bedrock.converse(
        modelId=MODEL_ID,
        system=[{"text": SYSTEM_PROMPT}],
        messages=messages,
        inferenceConfig={"maxTokens": MAX_ANSWER_TOKENS},
        # Short factual answers don't need a thinking step: faster and cheaper.
        additionalModelRequestFields={"reasoning_effort": "none"},
    )
    # Log sizes, never what visitors wrote.
    print(json.dumps({"stop": result["stopReason"], "usage": result["usage"]}))
    blocks = result["output"]["message"]["content"]
    return "".join(block.get("text", "") for block in blocks).strip()


def lambda_handler(event, context):
    try:
        messages = parse_messages(event)
    except BadRequest as error:
        return respond(400, {"error": str(error)})

    try:
        if not under_daily_limit():
            return respond(429, {"error": "daily_limit"})
        answer = ask_model(messages)
    except (ClientError, BotoCoreError) as error:
        print(json.dumps({"error": type(error).__name__, "detail": str(error)}))
        return respond(502, {"error": "model_unavailable"})

    if not answer:
        return respond(502, {"error": "empty_answer"})
    return respond(200, {"answer": answer})


if __name__ == "__main__":  # python handler.py "your question"
    question = {"messages": [{"role": "user", "text": " ".join(sys.argv[1:])}]}
    print(json.loads(lambda_handler({"body": json.dumps(question)}, None)["body"]))