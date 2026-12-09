"""Print the GPU backend actually used by a background CLI render (after the first frame is rendered)."""
import bpy


def report(scene, *_):
    import gpu
    try:
        print("GPUPROBE", scene.render.engine, gpu.platform.backend_type_get(), gpu.platform.renderer_get(), gpu.platform.vendor_get(), flush=True)
    except Exception as ex:
        print("GPUPROBE error", ex, flush=True)


bpy.app.handlers.render_post.append(report)
