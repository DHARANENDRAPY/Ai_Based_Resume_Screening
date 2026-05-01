def rank_candidates(candidates):
    """
    Takes a list of candidate dictionaries or models and sorts them 
    descending by match_score.
    """
    return sorted(candidates, key=lambda c: c.match_score if c.match_score else 0, reverse=True)
