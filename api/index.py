import os
import sys

# Add the backend folder to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'backend'))

from app import create_app

# Vercel requires an 'app' object exposed at the module level
app = create_app()
