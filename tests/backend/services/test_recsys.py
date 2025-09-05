import pytest
import torch
from unittest.mock import MagicMock, patch
from backend.services.recsys import get_recommendations, _get_recommendation_idxs
from backend.models import Artwork  # adjust import if needed


@pytest.fixture
def dummy_artworks():
    # Create dummy artworks with emb_idx attributes
    return [
        Artwork(
            id=1,
            title="Art1",
            artist="Artist1",
            genre="Genre1",
            year=2000,
            image_path="/path/to/0.jpg",
            thumb_path="/path/to/0.jpg",
            emb_idx=0,
        ),
        Artwork(
            id=2,
            title="Art2",
            artist="Artist2",
            genre="Genre2",
            year=2001,
            image_path="/path/to/1.jpg",
            thumb_path="/path/to/1.jpg",
            emb_idx=1,
        ),
    ]


@pytest.fixture
def dummy_embedding_matrix():
    # 3 items, 4-dimensional embeddings
    return torch.tensor(
        [
            [1.0, 0.0, 0.0, 0.0],  # emb_idx 0
            [0.0, 1.0, 0.0, 0.0],  # emb_idx 1
            [0.0, 0.0, 1.0, 0.0],  # emb_idx 2
        ]
    )


@patch("backend.services.recsys.get_session")
@patch("backend.services.recsys.get_artworks_by_ids")
@patch("backend.services.recsys.get_artworks_by_emb_idx")
@patch("backend.services.recsys.load_embeddings_matrix")
def test_get_recommendations_success(
    mock_load_embeddings,
    mock_get_by_emb_idx,
    mock_get_by_ids,
    mock_get_session,
    dummy_artworks,
    dummy_embedding_matrix,
):
    # Setup mocks
    mock_get_session.return_value.__enter__.return_value = MagicMock()
    mock_get_by_ids.return_value = dummy_artworks, 1
    mock_load_embeddings.return_value = dummy_embedding_matrix
    # Let's say recommendation returns emb_idx 2
    mock_get_by_emb_idx.return_value = [dummy_artworks[1]]  # returning artwork with emb_idx=1 just for example

    result = get_recommendations([1, 2], [])

    # Assertions
    assert mock_get_session.called
    assert mock_get_by_ids.called
    assert mock_load_embeddings.called
    assert mock_get_by_emb_idx.called
    assert isinstance(result, list)
    assert all(isinstance(a, Artwork) for a in result)


def test_get_recommendations_wrong_k():
    with pytest.raises(ValueError):
        get_recommendations([], [], k=-1)


def test_get_recommendations_empty_ids():
    with pytest.raises(ValueError):
        get_recommendations([], [])


@patch("backend.services.recsys.get_session")
@patch("backend.services.recsys.get_artworks_by_ids")
def test_get_recommendations_no_artworks(mock_get_by_ids, mock_get_session):
    mock_get_session.return_value.__enter__.return_value = MagicMock()
    mock_get_by_ids.return_value = [], 0

    with pytest.raises(LookupError):
        get_recommendations([999], [])


def test_basic_recommendation_behavior():
    # Set up dummy embeddings: 5 items, 3-dimensional
    embeddings = torch.tensor(
        [
            [1.0, 0.0, 0.0],  # index 0
            [0.0, 1.0, 0.0],  # index 1
            [0.0, 0.0, 1.0],  # index 2
            [0.7, 0.0, 0.0],  # index 3
            [0.0, 0.7, 0.0],  # index 4
        ]
    )

    idxs = torch.tensor([0])
    likes_idxs = torch.tensor([])

    recs = _get_recommendation_idxs(idxs, likes_idxs, embeddings, k=2)
    assert recs.shape == (2,)
    assert 0 not in recs
    assert recs[0].item() == 3
    assert recs[1].item() in {1, 2, 4}


def test_multiple_inputs():
    embeddings = torch.nn.functional.normalize(torch.rand(10, 128))  # unit normed
    idxs = torch.tensor([1, 3, 5])
    likes_idxs = torch.tensor([])
    recs = _get_recommendation_idxs(idxs, likes_idxs, embeddings, k=5)
    assert isinstance(recs, torch.Tensor)
    assert recs.shape == (5,)
    for i in idxs:
        assert i.item() not in recs.tolist()  # ensure excluded


def test_no_duplicates_in_output():
    embeddings = torch.nn.functional.normalize(torch.rand(20, 64))
    idxs = torch.tensor([0, 1, 2])
    likes_idxs = torch.tensor([])
    recs = _get_recommendation_idxs(idxs, likes_idxs, embeddings, k=10)
    assert len(set(recs.tolist())) == len(recs.tolist())


def test_exclude_all_other_items():
    embeddings = torch.randn(3, 8)
    idxs = torch.tensor([0, 1, 2])
    likes_idxs = torch.tensor([])
    with pytest.raises(ValueError):
        _get_recommendation_idxs(idxs, likes_idxs, embeddings, k=1)  # no other items to recommend


def test_likes_influence_recommendations():
    """Test that liked items influence the recommendation profile"""
    embeddings = torch.tensor([
        [1.0, 0.0, 0.0],  # index 0 - collection item
        [0.0, 1.0, 0.0],  # index 1 - like item
        [0.0, 0.0, 1.0],  # index 2 - different item
        [0.5, 0.5, 0.0],  # index 3 - hybrid of collection and like
        [0.0, 0.5, 0.5],  # index 4 - hybrid of like and different
    ])
    
    collection_idxs = torch.tensor([0])
    likes_idxs = torch.tensor([1])
    
    recs = _get_recommendation_idxs(collection_idxs, likes_idxs, embeddings, k=2, likes_alpha=0.5)
    assert recs.shape == (2,)
    assert 0 not in recs  # collection item excluded
    assert 1 not in recs  # liked item excluded
    # With likes_alpha=0.5, should prefer index 3 (hybrid) over pure items
    assert 3 in recs


def test_likes_excluded_from_recommendations():
    """Test that liked items are excluded from recommendations"""
    embeddings = torch.nn.functional.normalize(torch.rand(10, 64))
    collection_idxs = torch.tensor([0])
    likes_idxs = torch.tensor([1, 2, 3])
    
    recs = _get_recommendation_idxs(collection_idxs, likes_idxs, embeddings, k=5)
    
    # Ensure no liked items are recommended
    for like_idx in likes_idxs:
        assert like_idx.item() not in recs.tolist()
    
    # Ensure collection item is not recommended
    assert 0 not in recs.tolist()


@patch("backend.services.recsys.get_session")
@patch("backend.services.recsys.get_artworks_by_ids")
@patch("backend.services.recsys.get_artworks_by_emb_idx")
@patch("backend.services.recsys.load_embeddings_matrix")
def test_get_recommendations_with_likes(
    mock_load_embeddings,
    mock_get_by_emb_idx,
    mock_get_by_ids,
    mock_get_session,
    dummy_artworks,
    dummy_embedding_matrix,
):
    """Test get_recommendations with both collection and liked items"""
    mock_get_session.return_value.__enter__.return_value = MagicMock()
    
    # Mock collection and likes artworks
    collection_artworks = [dummy_artworks[0]]
    likes_artworks = [dummy_artworks[1]]
    
    mock_get_by_ids.side_effect = [
        (collection_artworks, 1),  # collection call
        (likes_artworks, 1),       # likes call
    ]
    mock_load_embeddings.return_value = dummy_embedding_matrix
    mock_get_by_emb_idx.return_value = [dummy_artworks[1]]
    
    result = get_recommendations([1], [2])
    
    # Verify both get_artworks_by_ids calls were made
    assert mock_get_by_ids.call_count == 2
    mock_get_by_ids.assert_any_call(mock_get_session.return_value.__enter__.return_value, [1])
    mock_get_by_ids.assert_any_call(mock_get_session.return_value.__enter__.return_value, [2])
    
    assert isinstance(result, list)
    assert all(isinstance(a, Artwork) for a in result)
