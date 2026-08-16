import asyncio
from dotenv import load_dotenv
from pydantic_ai import Agent
import time

async def main():
    load_dotenv()

    agent = Agent(
        'google:gemini-3.5-flash',
        system_prompt="You are a helpful assistant. You always answer with a single consise sentence."
    )

    start = time.time()
    response = await agent.run("What is Python?")
    print(response.output)
    print(f"time: {time.time()-start}")


if __name__ == "__main__":
    asyncio.run(main())
