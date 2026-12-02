import os

# Library rules. Confirm these with your team (the repo disagrees on the fine rate).
LOAN_PERIOD_DAYS = int(os.getenv("LOAN_PERIOD_DAYS", "14"))
FINE_PER_DAY = int(os.getenv("FINE_PER_DAY", "5"))   # rupees; matches test case TC-04A
MAX_ACTIVE_LOANS = int(os.getenv("MAX_ACTIVE_LOANS", "3"))
DEMAND_MIN_SEARCHES = int(os.getenv("DEMAND_MIN_SEARCHES", "3"))   # TC-04B uses 10/month; lowered for demos
LOW_STOCK_COPIES = int(os.getenv("LOW_STOCK_COPIES", "1"))
