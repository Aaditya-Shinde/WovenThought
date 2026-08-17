import asyncio
from dotenv import load_dotenv
from pydantic_ai import Agent
import time

async def main():
    load_dotenv()

    agent = Agent(
        'google:gemini-3.5-flash-lite',
        system_prompt="You are a helpful assistant. You always answer in a long paragraph."
    )

    async with agent.run_stream('What is Python?') as run:
        async for chunk in run.stream_text(delta=True) :
            print(chunk, end='', flush=True)


if __name__ == "__main__":
    asyncio.run(main())
