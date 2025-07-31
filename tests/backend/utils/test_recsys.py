import pytest
import torch
from backend.utils.recsys import get_recommendations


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

    recs = get_recommendations(idxs, embeddings, k=2)
    assert recs.shape == (2,)
    assert 0 not in recs
    assert recs[0].item() == 3
    assert recs[1].item() in {1, 2, 4}


def test_multiple_inputs():
    embeddings = torch.nn.functional.normalize(torch.rand(10, 128))  # unit normed
    idxs = torch.tensor([1, 3, 5])
    recs = get_recommendations(idxs, embeddings, k=5)
    assert isinstance(recs, torch.Tensor)
    assert recs.shape == (5,)
    for i in idxs:
        assert i.item() not in recs.tolist()  # ensure excluded


def test_no_duplicates_in_output():
    embeddings = torch.nn.functional.normalize(torch.rand(20, 64))
    idxs = torch.tensor([0, 1, 2])
    recs = get_recommendations(idxs, embeddings, k=10)
    assert len(set(recs.tolist())) == len(recs.tolist())


def test_exclude_all_other_items():
    embeddings = torch.randn(3, 8)
    idxs = torch.tensor([0, 1, 2])
    with pytest.raises(RuntimeError):
        get_recommendations(idxs, embeddings, k=1)  # no other items to recommend
