from utils.metadata_extractor import extract_email, extract_name

test_text = """
John Doe
Software Engineer
Email: john.doe@example.com
Phone: +1 234 567 8900
Location: San Francisco, CA

Skills: Python, React, SQL
"""

email = extract_email(test_text)
name = extract_name(test_text)

print(f"Extracted Name: {name}")
print(f"Extracted Email: {email}")

test_text_2 = """


Jane Smith
jane_smith_dev@gmail.com
(555) 000-1111
"""

email2 = extract_email(test_text_2)
name2 = extract_name(test_text_2)

print(f"Extracted Name 2: {name2}")
print(f"Extracted Email 2: {email2}")
