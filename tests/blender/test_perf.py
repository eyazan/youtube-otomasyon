"""Tests for core/blender/s3d/perf.py. Needs the `bpy` module (Blender's python or the bpy wheel);
skipped otherwise. Run: <python-with-bpy> -m unittest tests/blender/test_perf.py"""
import os
import sys
import unittest

try:
    import bpy  # noqa: F401
    import numpy as np
except ImportError:  # pragma: no cover
    bpy = None

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "core", "blender"))


def world_coords(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = ev.to_mesh()
    co = np.array([tuple(ev.matrix_world @ v.co) for v in me.vertices])
    ev.to_mesh_clear()
    return co


@unittest.skipIf(bpy is None, "bpy not available")
class FreezeInvariantStacks(unittest.TestCase):
    def setUp(self):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        self.s = bpy.context.scene
        self.s.frame_start, self.s.frame_end = 1, 40
        from s3d import perf
        self.perf = perf

    def _cube(self, name, size=1.0, loc=(0, 0, 0)):
        bpy.ops.mesh.primitive_cube_add(size=size, location=loc)
        o = bpy.context.active_object
        o.name = name
        return o

    def _animated_parent(self):
        p = bpy.data.objects.new("leg", None)
        self.s.collection.objects.link(p)
        p.rotation_euler = (0, 0, 0)
        p.keyframe_insert("rotation_euler", frame=1)
        p.rotation_euler = (0.9, 0.3, 0)
        p.location = (2, 0, -3)
        p.keyframe_insert("rotation_euler", frame=40)
        p.keyframe_insert("location", frame=40)
        return p

    def test_rigid_boolean_is_frozen_and_world_geometry_unchanged(self):
        leg = self._animated_parent()
        plate = self._cube("plate", 2)
        cutter = self._cube("hole", 0.6, (0.9, 0, 0.9))
        for o in (plate, cutter):
            o.parent = leg
        cutter.hide_render = True
        m = plate.modifiers.new("holes", "BOOLEAN")
        m.object = cutter
        m.solver = "EXACT"
        before = {}
        for f in (1, 13, 40):
            self.s.frame_set(f)
            before[f] = world_coords(plate)
        rep = self.perf.freeze_invariant_stacks(self.s)
        self.assertEqual([x["name"] for x in rep["frozen"]], ["plate"])
        self.assertEqual(len(plate.modifiers), 0)
        for f in (1, 13, 40):
            self.s.frame_set(f)
            after = world_coords(plate)
            self.assertEqual(after.shape, before[f].shape)
            self.assertLess(float(np.abs(after - before[f]).max()), 1e-5)

    def test_moving_cutter_is_kept(self):
        plate = self._cube("plate", 2)
        cutter = self._cube("hole", 0.6, (-1, 0, 0.9))
        cutter.keyframe_insert("location", frame=1)
        cutter.location = (1, 0, 0.9)
        cutter.keyframe_insert("location", frame=40)
        m = plate.modifiers.new("holes", "BOOLEAN")
        m.object = cutter
        rep = self.perf.freeze_invariant_stacks(self.s)
        self.assertEqual(rep["frozen"], [])
        self.assertEqual(rep["kept"][0]["name"], "plate")
        self.assertEqual(len(plate.modifiers), 1)

    def _lattice_case(self, amplitude):
        lat_d = bpy.data.lattices.new("lat")
        lat = bpy.data.objects.new("lat", lat_d)
        self.s.collection.objects.link(lat)
        lat.scale = (3, 3, 3)
        lat.shape_key_add(name="Basis")
        k = lat.shape_key_add(name="sag", from_mix=False)
        for i, pt in enumerate(lat_d.points):
            k.data[i].co = pt.co_deform.copy()
            k.data[i].co.z += amplitude
        kb = lat_d.shape_keys.key_blocks["sag"]
        kb.value = 0.0
        kb.keyframe_insert("value", frame=1)
        kb.value = 1.0
        kb.keyframe_insert("value", frame=40)
        deck = self._cube("deck", 1)
        deck.modifiers.new("sag", "LATTICE").object = lat
        return deck

    def test_active_lattice_is_kept(self):
        deck = self._lattice_case(0.5)
        rep = self.perf.freeze_invariant_stacks(self.s)
        self.assertIn("deck", [x["name"] for x in rep["kept"]])
        self.assertEqual(len(deck.modifiers), 1)

    def test_noop_lattice_is_frozen(self):
        deck = self._lattice_case(0.0)
        rep = self.perf.freeze_invariant_stacks(self.s)
        self.assertEqual([x["name"] for x in rep["frozen"]], ["deck"])
        self.assertEqual(len(deck.modifiers), 0)

    def test_mixed_stack_without_boolean_is_kept(self):
        deck = self._lattice_case(0.0)
        deck.modifiers.new("sub", "SUBSURF")
        deck.modifiers.new("lumps", "DISPLACE")
        rep = self.perf.freeze_invariant_stacks(self.s)
        self.assertEqual(rep["frozen"], [])
        self.assertIn("mixed stack", rep["kept"][0]["reason"])
        self.assertEqual(len(deck.modifiers), 3)

    def test_boolean_stack_is_eligible_even_with_subsurf(self):
        plate = self._cube("plate", 2)
        plate.modifiers.new("sub", "SUBSURF")
        plate.modifiers.new("holes", "BOOLEAN")
        self.assertEqual(self.perf._eligible(plate, ("BOOLEAN", "LATTICE")), (True, None))

    def test_topology_change_is_kept(self):
        # EXACT boolean after a subdivision under a rotating parent re-triangulates between frames here:
        # eligible by type, but the invariance check must refuse it.
        leg = self._animated_parent()
        plate = self._cube("plate", 2)
        cutter = self._cube("hole", 0.6, (0.9, 0, 0.9))
        plate.parent = cutter.parent = leg
        plate.modifiers.new("sub", "SUBSURF")
        plate.modifiers.new("holes", "BOOLEAN").object = cutter
        rep = self.perf.freeze_invariant_stacks(self.s)
        self.assertEqual(rep["frozen"], [])
        self.assertIn("topology", rep["kept"][0]["reason"])
        self.assertEqual(len(plate.modifiers), 2)

    def test_dry_run_changes_nothing(self):
        leg = self._animated_parent()
        plate = self._cube("plate", 2)
        cutter = self._cube("hole", 0.6, (0.9, 0, 0.9))
        plate.parent = cutter.parent = leg
        plate.modifiers.new("holes", "BOOLEAN").object = cutter
        rep = self.perf.freeze_invariant_stacks(self.s, dry_run=True)
        self.assertEqual(len(rep["frozen"]), 1)
        self.assertEqual(len(plate.modifiers), 1)


if __name__ == "__main__":
    unittest.main()
