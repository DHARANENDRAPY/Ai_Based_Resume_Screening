import re

# ── Master skills list with all common variants ───────────────────────────────
# Each entry: (canonical_name, [patterns_to_match])
SKILLS = [
    # Programming Languages
    ("Python",          ["python"]),
    ("Java",            ["\\bjava\\b"]),
    ("JavaScript",      ["javascript", "js\\b"]),
    ("TypeScript",      ["typescript", "ts\\b"]),
    ("C",               ["\\bc\\b"]),
    ("C++",             ["c\\+\\+", "cpp", "c plus plus"]),
    ("C#",              ["c#", "c sharp", "csharp"]),
    ("Go",              ["\\bgolang\\b", "\\bgo\\b(?= programming| lang| developer)"]),
    ("Ruby",            ["ruby"]),
    ("PHP",             ["\\bphp\\b"]),
    ("Swift",           ["\\bswift\\b"]),
    ("Kotlin",          ["kotlin"]),
    ("Scala",           ["scala"]),
    ("Rust",            ["\\brust\\b"]),
    ("R",               ["\\br programming\\b", "\\br language\\b", "\\br studio\\b"]),
    ("MATLAB",          ["matlab"]),
    ("Bash/Shell",      ["bash", "shell scripting", "shell script"]),
    ("Perl",            ["perl"]),
    ("VBA",             ["\\bvba\\b"]),
    ("Dart",            ["\\bdart\\b"]),

    # Web Frontend
    ("HTML",            ["html5?", "\\bhtml\\b"]),
    ("CSS",             ["css3?", "\\bcss\\b"]),
    ("React",           ["react\\.?js", "reactjs", "\\breact\\b"]),
    ("Vue.js",          ["vue\\.?js", "vuejs", "\\bvue\\b"]),
    ("Angular",         ["angular\\.?js", "angularjs", "\\bangular\\b"]),
    ("Svelte",          ["svelte"]),
    ("Next.js",         ["next\\.?js", "nextjs"]),
    ("Nuxt.js",         ["nuxt\\.?js", "nuxtjs"]),
    ("Tailwind CSS",    ["tailwind"]),
    ("Bootstrap",       ["bootstrap"]),
    ("Sass/SCSS",       ["\\bsass\\b", "\\bscss\\b"]),
    ("Redux",           ["redux"]),
    ("GraphQL",         ["graphql"]),
    ("REST API",        ["rest api", "restful", "\\brest\\b"]),
    ("Webpack",         ["webpack"]),

    # Web Backend
    ("Node.js",         ["node\\.?js", "nodejs", "\\bnode\\b(?= server| backend)"]),
    ("Express",         ["express\\.?js", "expressjs", "\\bexpress\\b"]),
    ("Flask",           ["\\bflask\\b"]),
    ("Django",          ["django"]),
    ("FastAPI",         ["fastapi"]),
    ("Spring Boot",     ["spring boot", "springboot"]),
    ("Spring",          ["\\bspring\\b(?! boot)"]),
    ("Laravel",         ["laravel"]),
    ("ASP.NET",         ["asp\\.net", "aspnet"]),
    (".NET",            ["\\.net framework", "\\.net core"]),
    ("Microservices",   ["microservices", "micro services"]),

    # Databases
    ("SQL",             ["\\bsql\\b"]),
    ("MySQL",           ["mysql"]),
    ("PostgreSQL",      ["postgresql", "postgres", "\\bpsql\\b"]),
    ("SQLite",          ["sqlite"]),
    ("MongoDB",         ["mongodb", "mongo"]),
    ("Redis",           ["redis"]),
    ("Elasticsearch",   ["elasticsearch", "elastic search"]),
    ("Cassandra",       ["cassandra"]),
    ("DynamoDB",        ["dynamodb"]),
    ("Oracle",          ["oracle db", "oracle database", "pl/sql"]),
    ("MSSQL",           ["mssql", "ms sql", "sql server"]),
    ("Firebase",        ["firebase"]),
    ("NoSQL",           ["nosql"]),
    ("Database Design", ["database design", "schema design", "er diagram", "rdbms"]),
    ("ORM",             ["\\borm\\b", "sqlalchemy", "hibernate", "entity framework"]),

    # Cloud & DevOps
    ("AWS",             ["\\baws\\b", "amazon web services"]),
    ("Azure",           ["azure", "microsoft azure"]),
    ("GCP",             ["\\bgcp\\b", "google cloud"]),
    ("Docker",          ["docker"]),
    ("Kubernetes",      ["kubernetes", "\\bk8s\\b"]),
    ("Terraform",       ["terraform"]),
    ("Ansible",         ["ansible"]),
    ("Jenkins",         ["jenkins"]),
    ("CI/CD",           ["ci/cd", "cicd", "continuous integration", "continuous deployment"]),
    ("Linux",           ["linux", "ubuntu", "centos", "debian"]),
    ("Nginx",           ["nginx"]),
    ("Serverless",      ["serverless", "aws lambda", "azure functions"]),

    # Data Science & ML
    ("Machine Learning",     ["machine learning", "\\bml\\b(?= model| algorithm| pipeline)"]),
    ("Deep Learning",        ["deep learning"]),
    ("Artificial Intelligence", ["artificial intelligence", "\\bai\\b(?= model| system)"]),
    ("Data Science",         ["data science"]),
    ("Data Analysis",        ["data analysis", "data analytics", "data analyst"]),
    ("NLP",                  ["natural language processing", "\\bnlp\\b"]),
    ("Computer Vision",      ["computer vision", "image processing", "image recognition"]),
    ("TensorFlow",           ["tensorflow"]),
    ("PyTorch",              ["pytorch"]),
    ("Keras",                ["keras"]),
    ("Scikit-learn",         ["scikit.learn", "sklearn"]),
    ("Pandas",               ["pandas"]),
    ("NumPy",                ["numpy"]),
    ("Matplotlib",           ["matplotlib", "seaborn", "plotly"]),
    ("Tableau",              ["tableau"]),
    ("Power BI",             ["power bi", "powerbi"]),
    ("Excel",                ["\\bexcel\\b", "ms excel", "microsoft excel"]),
    ("Statistics",           ["statistics", "statistical analysis", "hypothesis testing"]),
    ("Regression",           ["regression analysis", "linear regression", "logistic regression"]),
    ("Neural Networks",      ["neural network", "cnn", "rnn", "lstm", "transformer"]),
    ("LLM",                  ["\\bllm\\b", "large language model", "generative ai", "chatgpt", "gpt"]),

    # Mobile
    ("Android",              ["android"]),
    ("iOS",                  ["\\bios\\b", "\\bxcode\\b"]),
    ("React Native",         ["react native"]),
    ("Flutter",              ["flutter"]),

    # Version Control
    ("Git",                  ["\\bgit\\b"]),
    ("GitHub",               ["github"]),
    ("GitLab",               ["gitlab"]),
    ("Jira",                 ["jira"]),
    ("Agile",                ["agile"]),
    ("Scrum",                ["scrum"]),
    ("Kanban",               ["kanban"]),
    ("DevOps",               ["devops"]),

    # Security
    ("Cybersecurity",        ["cybersecurity", "cyber security", "information security"]),
    ("Network Security",     ["network security"]),
    ("Penetration Testing",  ["penetration testing", "pen testing", "ethical hacking"]),
    ("Ethical Hacking",      ["ethical hacking", "ceh"]),

    # Architecture
    ("System Design",        ["system design"]),
    ("OOP",                  ["object.oriented", "\\boop\\b", "oops"]),
    ("Unit Testing",         ["unit testing", "\\btdd\\b", "test driven"]),
    ("Selenium",             ["selenium"]),
    ("Pytest",               ["pytest"]),
    ("Jest",                 ["\\bjest\\b"]),

    # SAP
    ("SAP",                  ["\\bsap\\b", "sap hana", "sap mm", "sap sd", "sap fico", "sap abap"]),
    ("SAP ABAP",             ["sap abap", "\\babap\\b"]),

    # Business / Soft Skills
    ("Leadership",           ["leadership"]),
    ("Communication",        ["communication skills", "verbal communication", "written communication"]),
    ("Teamwork",             ["teamwork", "team player", "collaboration"]),
    ("Problem Solving",      ["problem solving", "analytical skills", "critical thinking"]),
    ("Project Management",   ["project management", "pmp", "prince2"]),
    ("Product Management",   ["product management", "product owner"]),
    ("Business Analysis",    ["business analysis", "business analyst", "requirements gathering", "brd", "frd"]),
    ("Salesforce",           ["salesforce", "sfdc"]),
    ("ERP",                  ["\\berp\\b", "enterprise resource"]),
    ("CRM",                  ["\\bcrm\\b", "customer relationship"]),

    # Domains
    ("Finance",              ["finance", "financial analysis", "accounting"]),
    ("Banking",              ["banking", "investment banking"]),
    ("Healthcare",           ["healthcare", "health care"]),
    ("E-Commerce",           ["e.commerce", "ecommerce"]),
    ("Supply Chain",         ["supply chain"]),

    # Extra tech
    ("Networking",           ["tcp/ip", "\\bdns\\b", "\\bvpn\\b", "networking", "ccna", "ccnp"]),
    ("Web Design",           ["web design", "ui/ux", "ui design", "ux design", "figma", "adobe xd"]),
    ("Testing/QA",           ["quality assurance", "\\bqa\\b", "software testing", "manual testing", "automation testing"]),
    ("ETL",                  ["\\betl\\b", "data pipeline", "data warehouse", "data integration"]),
    ("Hadoop",               ["hadoop", "spark", "hive", "\\bhdfs\\b", "mapreduce"]),
    ("Microcontroller",      ["arduino", "raspberry pi", "embedded", "microcontroller", "iot"]),
    ("Image Processing",     ["image processing", "opencv", "pattern recognition"]),
    ("Digital Marketing",    ["digital marketing", "seo", "sem", "google analytics", "social media marketing"]),
    ("Content Writing",      ["content writing", "copywriting", "technical writing"]),
]


def extract_skills(text: str) -> str:
    """
    Robust skill extraction using per-skill regex patterns.
    Returns a comma-separated string of matched canonical skill names.
    """
    if not text:
        return ""

    text_lower = text.lower()
    found = []

    for canonical, patterns in SKILLS:
        matched = False
        for pat in patterns:
            try:
                if re.search(pat, text_lower):
                    matched = True
                    break
            except re.error:
                pass
        if matched:
            found.append(canonical)

    return ", ".join(found)
