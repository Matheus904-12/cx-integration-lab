from pydantic import BaseModel, Field
from typing import Literal, Optional
from datetime import datetime

# Schema para RECEBER dados (Input)
# Simula o payload que vem do Mercado Livre/Shopee
class TicketCreate(BaseModel):
    external_id: str = Field(min_length=1, max_length=100)
    source: str = Field(min_length=1, max_length=50)  # Ex: "Mercado Livre"
    customer_name: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=5000)

# Schema para ATUALIZAR o status de um ticket
TicketStatus = Literal["new", "open", "pending", "solved"]


class TicketStatusUpdate(BaseModel):
    status: TicketStatus


# Schema para DEVOLVER dados (Output)
# O que nossa API responde para o Frontend
class TicketResponse(TicketCreate):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True