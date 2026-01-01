"""
General configuration module for Tester service.
Contains common settings used across all project strategies.
"""

import os
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent.parent
STORAGE_DIR = os.getenv("TESTER_STORAGE", str(PROJECT_ROOT / "Storage"))

os.makedirs(STORAGE_DIR, exist_ok=True)

LOGGING_CONFIG = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "standard": {
            "format": "%(asctime)s [%(levelname)s] %(name)s: %(message)s"
        },
    },
    "handlers": {
        "default": {
            "level": "INFO",
            "class": "logging.StreamHandler",
            "formatter": "standard",
        },
    },
    "loggers": {
        "": {
            "handlers": ["default"],
            "level": "INFO",
            "propagate": True
        }
    }
}

ERROR_MESSAGES = {
    "executable_not_found": "Executable not found",
    "compilation_failed": "Compilation failed",
    "invalid_input": "Invalid input format",
    "timeout": "Test execution timeout",
    "memory_error": "Memory allocation error",
}
