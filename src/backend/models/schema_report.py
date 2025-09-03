from pydantic import BaseModel, ConfigDict, Field
from enum import Enum
from typing import Optional
from datetime import datetime


class ReportReasonRead(BaseModel):
    id: int = Field(..., description="Unique reason identifier")
    label: str = Field(..., description="Reason label")
    code: str = Field(..., description="Reason code")
    is_active: bool = Field(..., description="Whether reason is active")

    model_config = ConfigDict(from_attributes=True)


class ReportStatus(str, Enum):
    pending = "pending"
    reviewed = "reviewed"
    dismissed = "dismissed"
    action_taken = "action_taken"


class ReportCreate(BaseModel):
    artwork_id: int = Field(..., gt=0, description="ID of the artwork being reported")
    reason_id: int = Field(..., gt=0, description="ID of the reason for reporting")
    description: Optional[str] = Field(
        None, description="Optional description/comment from user, especially useful for 'Other' reasons"
    )


class ReportRead(BaseModel):
    id: int = Field(..., description="Unique report identifier")
    artwork_id: int = Field(..., description="ID of the artwork being reported")
    reason_id: int = Field(..., description="ID of the reason for reporting")
    description: Optional[str] = Field(None, description="Optional description/comment from user")
    created_at: datetime = Field(..., description="When the report was created")
    status: ReportStatus = Field(..., description="Current status of the report")

    model_config = ConfigDict(from_attributes=True)


class ReportUpdate(BaseModel):
    status: Optional[ReportStatus] = Field(None, description="New status for the report")

    model_config = ConfigDict(from_attributes=True)
