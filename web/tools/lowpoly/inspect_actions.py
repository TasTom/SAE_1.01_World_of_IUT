"""Print animation actions and NLA strips in a Blender-imported FBX."""
import sys
import bpy

source = sys.argv[sys.argv.index('--') + 1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=source)
for action in bpy.data.actions:
    print('ACTION', action.name, tuple(action.frame_range))
for obj in bpy.context.scene.objects:
    if obj.animation_data:
        animation = obj.animation_data
        print('OBJECT', obj.name, 'action', animation.action.name if animation.action else None)
        for track in animation.nla_tracks:
            print(' TRACK', track.name, 'mute', track.mute)
            for strip in track.strips:
                print('  STRIP', strip.name, strip.action.name if strip.action else None,
                      tuple((strip.frame_start, strip.frame_end)), tuple((strip.action_frame_start, strip.action_frame_end)))
        if obj.type == 'ARMATURE':
            print('BONES', ', '.join(bone.name for bone in obj.pose.bones))
            for action in bpy.data.actions:
                if action.name.endswith(('|Idle', '|Walk')):
                    animation.action = action
                    for frame in ([1, 31, 61, 91, 121, 151, 181, 211] if action.name.endswith('|Idle') else [1, 4, 7, 10, 13, 16, 19, 22]):
                        bpy.context.scene.frame_set(frame)
                        bpy.context.view_layer.update()
                        feet = [bone for bone in obj.pose.bones if 'foot' in bone.name.lower()]
                        print(' POSE', action.name.split('|')[-1], frame,
                              [(bone.name, tuple(round(v, 3) for v in bone.head)) for bone in feet])
            idle = next(action for action in bpy.data.actions if action.name.endswith('|Idle'))
            walk = next(action for action in bpy.data.actions if action.name.endswith('|Walk'))
            for reset in (False, True):
                for preceding in (1, 7, 22):
                    animation.action = walk
                    bpy.context.scene.frame_set(preceding)
                    animation.action = idle
                    if reset:
                        for bone in obj.pose.bones:
                            bone.matrix_basis.identity()
                    bpy.context.scene.frame_set(1)
                    bpy.context.view_layer.update()
                    print(' CHECK', 'reset', reset, 'preceding', preceding,
                          [(bone.name, tuple(round(v, 3) for v in bone.head)) for bone in obj.pose.bones if 'foot' in bone.name.lower()])
