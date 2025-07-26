import torch
from torch import nn
from PIL import Image
from backend.utils.constants import ARTIST_IDX, GENRE_IDX, YEAR_MEAN, YEAR_STD
from backend.utils.embeddings import (
    _get_default_image_embedding_model,
    _embed_artwork_image,
    _embed_artwork_infos,
    embed_artwork,
)


def test_get_default_image_embedding_model_returns_model_and_transform():
    model, transform = _get_default_image_embedding_model()
    assert isinstance(model, nn.Module)
    assert callable(transform)
    assert not model.training


def test_get_default_image_embedding_model_is_cached():
    m1, _ = _get_default_image_embedding_model()
    m2, _ = _get_default_image_embedding_model()
    assert m1 is m2


def test_transform_accepts_pil_image():
    _, transform = _get_default_image_embedding_model()
    from PIL import Image

    img = Image.new("RGB", (224, 224))
    tensor = transform(img)
    assert isinstance(tensor, torch.Tensor)


def test_embed_artwork_image_returns_tensor_of_expected_shape():
    img = Image.new("RGB", (224, 224))
    embedding = _embed_artwork_image(img)
    assert isinstance(embedding, torch.Tensor)
    assert embedding.shape == (1280,)  # adapt if model changes
    assert embedding.requires_grad is False


def test_embed_artwork_infos_known_artist_genre():
    artist = list(ARTIST_IDX.keys())[0]
    genre = list(GENRE_IDX.keys())[0]
    year = 1900.0
    embedding = _embed_artwork_infos(artist, genre, year)
    expected_length = len(ARTIST_IDX) + len(GENRE_IDX) + 1
    assert isinstance(embedding, torch.Tensor)
    assert embedding.shape[0] == expected_length
    assert embedding[len(ARTIST_IDX) + len(GENRE_IDX)] == year
    assert embedding[ARTIST_IDX[artist]] == 1
    assert embedding[len(ARTIST_IDX) + GENRE_IDX[genre]] == 1


def test_embed_artwork_infos_unknown_artist_genre():
    embedding = _embed_artwork_infos("unknown_artist", "unknown_genre", 1900.0)
    assert embedding[: len(ARTIST_IDX)].sum() == 0
    assert embedding[len(ARTIST_IDX) : len(ARTIST_IDX) + len(GENRE_IDX)].sum() == 0


def test_embed_artwork_combines_embeddings():
    img = Image.new("RGB", (224, 224))
    artist = list(ARTIST_IDX.keys())[0]
    genre = list(GENRE_IDX.keys())[0]
    year = 1880

    embedding = embed_artwork(img, artist, genre, year)
    expected_length = 1280 + len(ARTIST_IDX) + len(GENRE_IDX) + 1
    assert embedding.shape[0] == expected_length

    norm_year = (year - YEAR_MEAN) / YEAR_STD
    assert torch.isclose(embedding[-1], torch.tensor(norm_year))
