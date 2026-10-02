import os
import asyncio
from typing import List, Optional
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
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

# Initialize Pydantic AI Agent with Gemini 3.5 Flash Lite
agent = Agent(
    'google:gemini-3.5-flash-lite',
    system_prompt="You are a helpful assistant. Synthesize and answer based on any provided context nodes or chat history concisely."
)

app = FastAPI()

# Enable CORS for local React frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Flexible schema supporting both standard linear messages and multi-branch DAG nodes
class HistoryItem(BaseModel):
    # Standard linear format
    role: Optional[str] = None
    content: Optional[str] = None

    # Multi-branch DAG node format (from getAncestorContext)
    nodeId: Optional[str] = None
    prompt: Optional[str] = None
    response: Optional[str] = None
    parents: Optional[List[str]] = Field(default_factory=list)

# Chat payload model
class ChatRequest(BaseModel):
    prompt: str
    history: Optional[List[HistoryItem]] = []

@app.post("/api/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"Received prompt: '{request.prompt}' with {len(request.history)} ancestor history items")
    
    # Map incoming single or multi-branch context to Pydantic AI ModelMessage format
    message_history: List[ModelMessage] = []

    for item in request.history:
        # Case 1: Legacy/Standard linear context { role: "user" | "assistant", content: "..." }
        if item.role and item.content:
            if item.role == "user":
                message_history.append(
                    ModelRequest(parts=[UserPromptPart(content=item.content)])
                )
            elif item.role == "assistant":
                message_history.append(
                    ModelResponse(parts=[TextPart(content=item.content)])
                )
        
        # Case 2: Multi-branch DAG node context { nodeId, prompt, response, parents }
        else:
            if item.prompt:
                node_tag = f"[Branch Node: {item.nodeId}]" if item.nodeId else ""
                user_text = f"{node_tag} Prompt: {item.prompt}".strip()
                message_history.append(
                    ModelRequest(parts=[UserPromptPart(content=user_text)])
                )
            if item.response:
                node_tag = f"[Branch Node: {item.nodeId}]" if item.nodeId else ""
                assistant_text = f"{node_tag} Response: {item.response}".strip()
                message_history.append(
                    ModelResponse(parts=[TextPart(content=assistant_text)])
                )

    try:
        # Pass compiled message history into Pydantic AI agent
        result = await agent.run(
            request.prompt,
            message_history=message_history if message_history else None
        )
        
        print("AI Response generated successfully.")
        
        response_text = result.data if hasattr(result, 'data') else getattr(result, 'output', str(result))

        return {
            "status": "success", 
            "response": response_text
        }
    
    except Exception as e:
        print(f"Error during AI generation: {e}")
        return {
            "status": "error", 
            "response": f"The AI encountered an error while processing your request: {str(e)}"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)