#!/usr/bin/env bash
# Re-download every CC0 Poly Haven asset the Stickman Blender rooms use (assets/ is git-ignored, so a NEW chat/container
# starts without them) and re-paint the procedural rug. Safe to re-run: files already present are skipped.
#   bash tools/get_stick_assets.sh
# Rooms that need them: blender_scripts/stickman_living_room.py, stickman_office.py, stickman_kitchen_real.py (+ the chair set).
# When a room script starts using a NEW Poly Haven id, add it to the right list below.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/get_polyhaven.py model ArmChair_01 ClassicConsole_01 CoffeeTable_01 GreenChair_01 Ottoman_01 Shelf_01 Sofa_01 Television_01 bananas binder_notebook book_encyclopedia_set_01 brass_candleholders brass_pan_01 brass_vase_01 cardboard_box_01 carved_wooden_elephant ceiling_fan ceramic_pot ceramic_vase_02 chess_set clipboard decorative_book_set_01 desk_lamp_arm_01 dining_chair_02 dining_table electric_stove fancy_picture_frame_01 fancy_picture_frame_02 food_apple_01 gothic_coffee_table hanging_industrial_lamp hanging_picture_frame_01 hanging_picture_frame_02 hanging_picture_frame_03 jug_01 lemon mantel_clock_01 metal_office_desk mid_century_lounge_chair modern_arm_chair_01 modern_ceiling_lamp_01 modern_coffee_table_01 office_notepads pachira_aquatica_01 painted_wooden_cabinet painted_wooden_cabinet_02 painted_wooden_chair_02 painted_wooden_shelves pot_enamel_01 potted_plant_01 potted_plant_02 potted_plant_04 side_table_01 sofa_02 sofa_03 standing_picture_frame_01 standing_picture_frame_02 stationery_supplies tea_set_01 throw_pillows_01 vintage_electric_kettle vintage_radio_transceiver vintage_stapler vintage_suitcase vintage_wooden_drawer_01 wall_clock wicker_basket_01 wooden_bookshelf_worn wooden_bowl_01 wooden_bowl_02 wooden_cutting_board wooden_spoon yellow_onion 
python3 tools/get_polyhaven.py texture beige_wall_001 ceiling_interior checkered_pavement_tiles dark_paneled_wood fabric_pattern_05 fabric_pattern_07 floor_tiles_06 herringbone_parquet interior_tiles linoleum_brown long_white_tiles oak_veneer_01 painted_plaster_wall poly_wool_herringbone quatrefoil_jacquard_fabric rectangular_parquet rough_linen wood_floor 
python3 tools/get_polyhaven.py hdri autumn_park brown_photostudio_02 citrus_orchard_road studio_small_08 urban_street_01 
[ -f assets/textures/rug_oriental/diffuse.png ] || python3 tools/make_rug_texture.py
echo "Stickman room assets ready: $(ls assets/models | wc -l) models, $(ls assets/textures | wc -l) textures, $(ls assets/hdris | wc -l) HDRIs"
