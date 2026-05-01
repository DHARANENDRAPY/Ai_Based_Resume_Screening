import sys, os
sys.path.insert(0, os.getcwd())

from utils.metadata_extractor import extract_name, extract_email, extract_metadata

cases = [
    # Case 1: name buried on line 13, section headers at top
    ("Case1_buried_name", """OBJECTIVE

EXECUTIVE SUMMARY

AREAS OF EXPERTISE

PRODUCT PORTFOLIO

EXPERIENCE

EDUCATION AND
TRAINING

Jessica Claire

@ Montgomery Street, San Francisco, CA 94105 2 (555) 432-1000 resumesample@example.com

Data Science and Engineering Leader looking for a senior leadership position..."""),

    # Case 2: name split across two lines ALL-CAPS
    ("Case2_split_caps", """JESSICA
CLAIRE

resumesample@example.com
(555) 432-1000

9 100 Montgomery St. 10th Floor

SKILLS"""),

    # Case 3: name at very top, clean
    ("Case3_top_clean", """Diana Dawa

Data Scientist

diana@novoresume.com
Palo Alto, CA"""),

    # Case 4: no name, starts with objective paragraph
    ("Case4_no_name", """RESUME OBJECTIVE

Data Scientist with 5+ years of experience executing data-driven solutions to increase efficiency,
accuracy, and utility of internal data processing.

SKILLS

DATA SCIENTIST
Microsoft, Tucson, AZ / September 2015 - Present"""),
]

print("=" * 60)
print("NAME EXTRACTION TEST")
print("=" * 60)
for label, text in cases:
    meta = extract_metadata(text)
    name = meta['name']
    email = meta['email']
    status = "OK" if name and name != "Unknown Candidate" else "FAIL"
    print(f"\n[{status}] {label}")
    print(f"  Name : {repr(name)}")
    print(f"  Email: {repr(email)}")
