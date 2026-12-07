"""Regressões da política RGBA usando frames pequenos e reais da Pillow, sem Blender."""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from PIL import Image

HERE = Path(__file__).resolve().parents[1]
SCRIPT = HERE / "build_atlas.py"

class ColorPolicyTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.frames = self.root / "frames"
        self.frames.mkdir()
        for row in ("front", "back", "side", "west"):
            for n in range(8):
                im = Image.new("RGBA", (16, 16))
                for y in range(16):
                    for x in range(16):
                        im.putpixel((x, y), ((x*15+n*13)%256, (y*13+n*9)%256,
                                          ((x+y)*9+len(row)*6)%256, 255 if 1<x<14 and 1<y<14 else 0))
                im.save(self.frames / f"{row}_{n}.png")

    def pack(self, output, flag=None, script=SCRIPT):
        cmd = [sys.executable, str(script), str(self.frames), str(output), "16"]
        if flag:
            cmd.append(flag)
        return subprocess.run(cmd, capture_output=True, text=True)

    def test_default_rgba_and_palette_only_explicit(self):
        base = self.root / "base.png"
        result = self.pack(base)
        self.assertEqual(result.returncode, 0, result.stderr)
        with Image.open(base) as original:
            self.assertEqual(original.mode, "RGBA")
            self.assertEqual(original.size, (128, 64))
            self.assertGreater(len(set(original.getdata())), 256)
            compact = self.root / "compact.png"
            result = self.pack(compact, "palette")
            self.assertEqual(result.returncode, 0, result.stderr)
            with Image.open(compact) as reduced:
                self.assertEqual(reduced.mode, "RGBA")
                self.assertLessEqual(len(set(reduced.getdata())), 256)
                self.assertNotEqual(original.tobytes(), reduced.tobytes())

    def test_unsupported_modes_rejected_without_output(self):
        for flag in ("palette=1", "palette=257", "automatic"):
            with self.subTest(flag=flag):
                out = self.root / (flag.replace("=", "-") + ".png")
                self.assertNotEqual(self.pack(out, flag).returncode, 0)
                self.assertFalse(out.exists())

    def test_guard_rejects_oversize_before_write(self):
        isolated = self.root / "isolated"; isolated.mkdir()
        shutil.copy2(SCRIPT, isolated / "build_atlas.py")
        config = json.loads((HERE / "atlas_policy.json").read_text())
        config["maxSheetBytes"] = 100
        (isolated / "atlas_policy.json").write_text(json.dumps(config))
        out = self.root / "oversize.png"
        result = self.pack(out, script=isolated / "build_atlas.py")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("excede 1 MiB", result.stderr)
        self.assertFalse(out.exists())

if __name__ == "__main__":
    unittest.main()
