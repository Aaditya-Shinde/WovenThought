import os
import asyncio
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pydantic_ai import Agent

# Load environment variables (Make sure you have a .env file with GEMINI_API_KEY)
load_dotenv()

# Initialize the Pydantic AI Agent with your specified model and prompt
agent = Agent(
    'google:gemini-3.5-flash-lite',
    system_prompt="You are a helpful assistant. You always answer in a long paragraph."
)

# Initialize FastAPI app
app = FastAPI()

# Enable CORS so your React frontend (localhost:5173) can communicate with this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define the expected JSON payload from the frontend
class ChatRequest(BaseModel):
    prompt: str

# The endpoint that matches your frontend fetch request
@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"Received prompt from canvas: {request.prompt}")
    
    try:
        # Run the agent asynchronously (waiting for the full response)
        # Note: We are using .run() here instead of .run_stream() so it easily 
        # returns as a single JSON object to your current frontend console.log
        result = await agent.run(request.prompt)
        
        print("AI Response generated successfully.")
        
        # Return the AI's response text back to the frontend
        return {
            "status": "success", 
            "response": result.output
        }
    
    except Exception as e:
        print(f"Error during AI generation: {e}")
        return {
            "status": "error", 
            "response": "The AI encountered an error while processing your request."
        }

if __name__ == "__main__":
    import uvicorn
    # Run the server on port 8000
    uvicorn.run(app, host="127.0.0.1", port=8000)