import torch


def get_recommendations(idxs: torch.Tensor, embeddings: torch.Tensor, k: int = 10) -> torch.Tensor:
    """Retrieves the best recommendations given a set of indices and a matrix of embeddings.

    Parameters
    ----------
    idxs : torch.Tensor
        The (m,) dimensional tensor indicating the indices of the user-selected items.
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
        raise RuntimeError("Too many user selected indices.")
    k = min(embeddings.size(0), k)
    user_profile = embeddings[idxs].mean(dim=0)
    similarities = user_profile @ embeddings.T
    similarities[idxs] = -torch.inf
    return torch.topk(similarities, k).indices
