#!/bin/bash
# Downloads EVERY free (CC0) Poly Haven asset the fig tree v2 scripts use into ./assets (git-ignored), at the SAME resolution
# as the cloud copy, then paints the leaf cards — so a render on another computer matches the cloud render.
#   bash tools/fetch_fig_assets.sh        (safe to re-run: files already downloaded are skipped)
set -e
cd "$(dirname "$0")/.."
PY=${PY:-python3}
for m in antique_ceramic_vase_01:1k brass_pot_01:1k carved_wooden_plate:2k ceramic_pot:2k ceramic_vase_01:1k ceramic_vase_03:1k coast_land_rocks_02:2k dead_tree_trunk:2k grass_medium_01:2k grass_medium_02:2k jug_01:2k namaqualand_rocks_01:2k namaqualand_stones_01:2k nettle_plant:2k planter_pot_clay:2k rock_07:2k rock_09:2k shrub_01:2k shrub_02:2k shrub_03:2k shrub_04:2k small_wooden_table_01:2k stone_01:2k tree_small_02:2k weed_plant_02:2k wicker_basket_01:2k wicker_basket_02:2k wooden_bowl_01:2k wooden_bowl_02:1k wooden_bucket_01:1k wooden_stool_01:2k wooden_stool_02:2k wooden_table_02:2k; do id=${m%%:*}; res=${m##*:}; echo "model $id ($res)"; $PY tools/get_polyhaven.py model $id --res $res; done
for t in aerial_grass_rock aerial_rocks_02 bark_brown_02 bark_platanus bark_willow beige_wall_001 burned_ground_01 clay_plaster clay_roof_tiles dark_wood dry_ground_01 dry_ground_rocks fabric_pattern_07 grass_path_2 hessian_230 japanese_cedar_bark large_floor_tiles_02 large_sandstone_blocks leafy_grass lichen_rock marble_01 monastery_stone_floor old_sandstone_02 old_stone_wall old_wood_floor rock_boulder_dry rock_face rock_surface rocky_terrain_02 rocky_trail rough_wood rustic_stone_wall sandstone_cracks sparse_grass stacked_stone_wall stone_pavers stone_tiles stony_dirt_path white_plaster_rough_01 white_sandstone_blocks_02 withered_grass wood_table_worn worn_plaster_wall worn_rock_natural_01 yellow_stone_wall ; do echo "texture $t"; $PY tools/get_polyhaven.py texture $t --res 2k; done
for h in industrial_sunset_02_puresky kloofendal_43d_clear_puresky kloofendal_48d_partly_cloudy_puresky kloofendal_overcast_puresky qwantani_dusk_2_puresky qwantani_moonrise_puresky qwantani_morning_puresky qwantani_night_puresky ; do echo "hdri $h"; $PY tools/get_polyhaven.py hdri $h --res 4k; done
# leaf cards (painted by code, seeded = identical everywhere): v1 cards first, then the realistic fig cards replace fig_*
$PY blender_scripts/fig_leaf_textures.py
$PY tools/make_fig_leaves.py
mkdir -p assets/textures/leaves && cp blender/library/leaves/cypress_*.png assets/textures/leaves/   # self-painted cypress cards (no generator script)
echo "assets ready: $(du -sh assets | cut -f1)"
