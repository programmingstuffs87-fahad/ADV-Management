import os
import shutil

for d in ['node_modules', 'frontend/node_modules', 'backend/node_modules']:
    try:
        if os.path.islink(d) or os.path.isjunction(d):
            os.unlink(d)
            print(f"Unlinked {d}")
        else:
            shutil.rmtree(d, ignore_errors=True)
            print(f"Removed {d}")
    except Exception as e:
        print(f"Failed {d}: {e}")
