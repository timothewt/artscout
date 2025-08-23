from functools import lru_cache
from PIL import Image
import torch
from typing import Callable
from torch import nn
from torchvision.models import efficientnet_v2_s, EfficientNet_V2_S_Weights
from backend.constants import (
    ARTIST_IDX,
    EMBEDDINGS_MATRIX_PATH,
    GENRE_IDX,
    YEAR_MEAN,
    YEAR_STD,
)


@lru_cache(maxsize=1)
def _get_default_image_embedding_model(
    device: torch.device = torch.device("cpu"),
) -> tuple[nn.Module, Callable[[Image.Image], torch.Tensor]]:
    """Builds the model used to embed the artworks images.

    Parameters
    ----------
    device : torch.device
        Torch device on which the model will run. Default is on CPU.

    Returns
    -------
    tuple[nn.Module, Callable[[PIL.Image.Image], torch.Tensor]]
        The default model used to embed artwork images, and the preprocessing transform.
    """
    weights = EfficientNet_V2_S_Weights.DEFAULT
    base_model = efficientnet_v2_s(weights=weights)
    base_model.eval()

    embeddings_model = nn.Sequential(
        base_model.features,
        base_model.avgpool,
        nn.Flatten(),
    )
    embeddings_model.eval()

    return embeddings_model.to(device), weights.transforms().to(device)


def _embed_artwork_image(image: Image.Image, device: torch.device = torch.device("cpu")) -> torch.Tensor:
    """Embeds the artworks using the image model.

    Parameters
    ----------
    image : PIL.Image.Image
        The artwork image to embed into the latent space.
    device : torch.device
        Torch device on which the model will run. Default is on CPU.

    Returns
    -------
    torch.Tensor
        The image embedding of shape (1280,).
    """
    model, transform = _get_default_image_embedding_model(device)
    with torch.no_grad():
        return model(transform(image).to(device).unsqueeze(0)).squeeze(0)


def _embed_artwork_infos(artist: str, genre: str, year: float) -> torch.Tensor:
    """Embeds the artwork infos such as the artist into one-hot encoded values, to make a valid artwork embedding.

    Parameters
    ----------
    artist : str
        The name of the artist.
    genre : str
        The painting genre category.
    year : float
        The (eventually normalized) year of the painting.

    Returns
    -------
    torch.Tensor
        The one-hot encoded artwork infos (except for year which is put raw).
    """
    if artist in ARTIST_IDX:
        artist_encoding = nn.functional.one_hot(torch.tensor([ARTIST_IDX[artist]]), len(ARTIST_IDX)).squeeze(0)
    else:
        artist_encoding = torch.zeros((len(ARTIST_IDX),))

    if genre in GENRE_IDX:
        genre_encoding = nn.functional.one_hot(torch.tensor([GENRE_IDX[genre]]), len(GENRE_IDX)).squeeze(0)
    else:
        genre_encoding = torch.zeros((len(GENRE_IDX),))

    return torch.cat([artist_encoding, genre_encoding, torch.tensor([year])], dim=-1)


def embed_artwork(
    image: Image.Image,
    artist: str,
    genre: str,
    year: int | None,
    device: torch.device = torch.device("cpu"),
) -> torch.Tensor:
    """Embeds an artowrk into a tensor.

    Parameters
    ----------
    image : torch.Tensor
        The artwork image to embed into the latent space.
    artist : str
        The name of the artist.
    genre : str
        The painting genre category.
    year : int | None
        The year of the painting, None if not available. Default is None.
    device : torch.device
        Torch device on which the model will run. Default is cpu.

    Returns
    -------
    torch.Tensor
        The complete artwork embedding.
    """
    norm_year = ((year or YEAR_MEAN) - YEAR_MEAN) / YEAR_STD
    return torch.cat(
        [
            _embed_artwork_image(image, device).cpu(),
            _embed_artwork_infos(artist, genre, norm_year),
        ],
        dim=-1,
    )


@lru_cache(maxsize=1)
def load_embeddings_matrix() -> torch.Tensor:
    """Loads the artworks embeddings matrix from the filesystem.

    Returns
    -------
    torch.Tensor
        The embedding matrix of shape (num_artworks, dim_embeddings).

    Raises
    ------
    FileNotFoundError
        If the embedding matrix is not found at the correct path.
    """
    matrix = torch.load(EMBEDDINGS_MATRIX_PATH, map_location="cpu").half()
    return matrix
