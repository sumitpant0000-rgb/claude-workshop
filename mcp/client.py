"""Supabase client singleton — import `supabase` from here everywhere."""

import os
from functools import lru_cache

from dotenv import load_dotenv
from supabase import Client, create_client

load_dotenv()


@lru_cache(maxsize=1)
def get_client() -> Client:
    """Return a cached Supabase client instance.

    Returns:
        A configured Supabase client.

    Raises:
        ValueError: If required environment variables are not set.
    """
    url = os.environ.get("SUPABASE_URL")
    key = os.environ.get("SUPABASE_ANON_KEY")
    if not url or not key:
        raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set in environment.")
    return create_client(url, key)
