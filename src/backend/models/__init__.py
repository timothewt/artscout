from backend.models.artwork import Artwork
from backend.models.schema_artwork import ArtworkRead
from backend.models.schema_recommendationrequest import RecommendationRequest
from backend.models.report import Report, ReportReason
from backend.models.schema_report import ReportCreate, ReportRead, ReportReasonRead
from backend.models.analytics import (
    Recommendation,
    RecommendationLike,
    RecommendationView,
    UserLike,
    RecommendationShare,
)
from backend.models.schema_analytics import (
    RecommendationCreate,
    RecommendationInteractionCreate,
    UserLikeCreate,
    RecommendationResponse,
)
