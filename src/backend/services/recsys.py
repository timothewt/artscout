from typing import Sequence
import torch
from backend.db import get_session, get_artworks_by_ids, get_artworks_by_emb_idx
from backend.models import Artwork
from backend.utils import load_embeddings_matrix


def get_recommendations(collection_ids: list[int], likes_ids: list[int], k: int = 10) -> Sequence[Artwork]:
    """Retrieves recommended artworks from the database.

    Parameters
    ----------
    collection_ids : list[int]
        The list of user-selected artwork database identifiers.
    likes_ids : list[int]
        The list of user-liked artworks used to personalize the recommendation.
    k : int
        The number of items indices to return. Default is 10.

    Returns
    -------
    Sequence[Artwork]
        The top-k recommended artwork database entries.

    Raises
    ------
    ValueError
        If the provided ids list is empty.
    LookupError
        If no artworks correspond to the given id in the database.
    """
    if k <= 0:
        raise ValueError(f"k must be larger than 0. Given {k}.")
    if not collection_ids:
        raise ValueError("You must provide at least one artwork ID.")

    with get_session() as session:
        collection_artworks, _ = get_artworks_by_ids(session, collection_ids)
        if not collection_artworks:
            raise LookupError(f"No artworks found with the given IDs: {collection_ids}.")

        emb_idxs = torch.tensor([artwork.emb_idx for artwork in collection_artworks])
        emb_mat = load_embeddings_matrix()
        recommeneded_emb_idxs = _get_recommendation_idxs(emb_idxs, emb_mat, k=k)

        return get_artworks_by_emb_idx(session, recommeneded_emb_idxs.tolist())


def _get_recommendation_idxs(idxs: torch.Tensor, embeddings: torch.Tensor, k: int = 10) -> torch.Tensor:
    """Retrieves the best recommendations given a set of indices and a matrix of embeddings.

    Parameters
    ----------
    idxs : torch.Tensor
        The (m,) dimensional tensor indicating the indices of the user-selected items in the embeddings matrix.
    embeddings : torch.Tensor
        The embeddings matrix of all items, of dimensions (m, dim_embeddings).
    k : int
        The number of items indices to return. Default is 10.

    Returns
    -------
    torch.Tensor
        A (k,) dimensional tensor of items indices, recommended from the user-selected items.
    """
    if idxs.size(0) >= embeddings.size(0):
        raise ValueError("Too many user selected indices.")
    k = min(embeddings.size(0), k)

    with torch.no_grad():
        user_profile = embeddings[idxs].mean(dim=0)
        similarities = torch.mv(embeddings, user_profile)
        similarities[idxs] = -torch.inf
        result_indices = torch.topk(similarities, k).indices.clone()

        return result_indices
