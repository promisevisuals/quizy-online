# Helper for the extra question files (more_*.py): appends to an existing land so
# the ids of the original questions stay the same.
from part1 import LANDS

def add(lid, kids, adults):
    l = next(x for x in LANDS if x["id"] == lid)
    l["kids"] = l["kids"] + kids
    l["adults"] = l["adults"] + adults
