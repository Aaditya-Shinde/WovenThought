import os
import asyncio
from typing import List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from pydantic_ai import Agent
from pydantic_ai.messages import (
    ModelMessage, 
    ModelRequest, 
    ModelResponse, 
    UserPromptPart, 
    TextPart
)

# Load environment variables
load_dotenv()

# Initialize Pydantic AI Agent
agent = Agent(
    'google:gemini-3.5-flash-lite',
    system_prompt="You are a helpful assistant. You always answer in minimal text."
)

app = FastAPI()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define context item model matching { role: "user" | "assistant", content: "..." }
class ContextMessage(BaseModel):
    role: str
    content: str

# Update payload to accept history list
class ChatRequest(BaseModel):
    prompt: str
    history: Optional[List[ContextMessage]] = []

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"Received prompt: {request.prompt} with {len(request.history)} ancestor history messages")
    
    # Map frontend context array to Pydantic AI ModelMessage format
    message_history: List[ModelMessage] = []
    for item in request.history:
        if item.role == "user":
            message_history.append(
                ModelRequest(parts=[UserPromptPart(content=item.content)])
            )
        elif item.role == "assistant":
            message_history.append(
                ModelResponse(parts=[TextPart(content=item.content)])
            )
    
    try:
        # Pass compiled message_history into Pydantic AI agent
        result = await agent.run(
            request.prompt,
            message_history=message_history if message_history else None
        )
        
        print("AI Response generated successfully.")
        
        response_text = result.data if hasattr(result, 'data') else result.output

        return {
            "status": "success", 
            "response": response_text
        }
    
    except Exception as e:
        print(f"Error during AI generation: {e}")
        return {
            "status": "error", 
            "response": "The AI encountered an error while processing your request."
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)