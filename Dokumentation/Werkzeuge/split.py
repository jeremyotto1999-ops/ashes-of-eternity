import bpy, mathutils as m,os
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('lantern/Lantern_Wall.gltf'))
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=0.00001);bpy.ops.mesh.separate(type='LOOSE');bpy.ops.object.mode_set(mode='OBJECT')
for o in bpy.context.scene.objects:print('Part',o.name,len(o.data.polygons),*(round(v,2) for pt in [o.bound_box[0],o.bound_box[6]] for v in pt))
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.context.scene.objects:
 if o.bound_box[6][2]<.76 and o.bound_box[6][1]<-.6:o.select_set(True)
bpy.context.view_layer.objects.active=bpy.context.selected_objects[0]
bpy.ops.object.join()
obj=bpy.context.object
obj.name='Weglicht'
for v in obj.data.vertices:v.co.y+=.805
for im in bpy.data.images:
 if im.size[0]>512:im.scale(512,512);im.pack()
bpy.ops.export_scene.gltf(filepath=os.path.abspath('game/assets/780/weglicht.glb'),export_format='GLB',use_selection=True)
