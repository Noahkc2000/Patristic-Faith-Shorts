import React from 'react';
import {Composition} from 'remotion';
import './fonts';
import {JobsCompositions} from './jobs/JobsRoot';
import {X3dCompositions} from '../remotion_studio/src/X3dRoot';
import {CharacterSheet} from './CharacterSheet';
import {FathersSheet} from './FathersSheet';
import {ClipsEdit, clipsEditDuration} from './ClipsEdit';
import {ArkEdit, arkEditDuration} from './ArkEdit';
import {ArkCode, arkCodeDuration} from './ark/ArkCode';
import {FaceStyles} from './FaceStyles';
import {SignatureLooks} from './SignatureLooks';
import {EyeOptions} from './EyeOptions';
import {HoodSample} from './HoodSample';
import {ThumbnailVertical, ThumbnailWide} from './Thumbnail';
import {JonahEdit, jonahEditDuration} from './JonahEdit';
import {JonahThumb} from './JonahThumb';
import {JonahThumbCode} from './JonahThumbCode';
import {MoralVideo, moralDuration} from './moral/MoralVideo';
import {MoralThumb} from './moral/MoralThumb';
import {SackThumbA, SackThumbB, SackThumbC, SackThumbD} from './sack/SackThumb';
import {GodVideo, godDuration} from './god/GodVideo';
import {GodThumb} from './god/GodThumb';
import {God5Video, god5Duration} from './god2/God2Video';
import {IotaVideo, iotaDuration} from './iota/IotaVideo';
import {IconTextures} from './iota3d/IconTextures';
import {SackCastSheet} from './sack/SackCast';
import {SackThumb} from './sack/SackThumbV1';
import {IotaThumb1, IotaThumb2, IotaThumb3, IotaThumb4} from './iota/IotaThumb';
import {BeardLayerTest} from './BeardLayerTest';
import {StickCast, StickExpressions, StickPoses, StickVisemes} from './stickman/StickSheets';
import {StickSample, STICK_SAMPLE_FRAMES} from './stickman/StickSample';
import {TBNAvatarMug, TBNAvatarShrug, TBNAvatarReceipt, TBNBanner, TBNBannerGuides} from './stickman/Brand';
import {TBNReader, TBNBannerFlat, TBNBannerRoom, TBNBannerDoodles} from './stickman/BrandV2';
import {TBNChairA, TBNChairB, TBNChairC, TBNFaceSheet} from './stickman/BrandV3';
import {BatsVideo, BATS_FRAMES} from './stickman/bats/BatsVideo';
import {SurgeonVideo, SURGEON_FRAMES} from './stickman/surgeon/SurgeonVideo';
import {PigVideo, PIG_FRAMES} from './stickman/pig/PigVideo';
import {StickDemoVideo, DEMO_FRAMES} from './stickman/demo/DemoVideo';
import {CaptainVideo, CAPTAIN_FRAMES} from './stickman/captain/CaptainVideo';
import {HansTest} from './stickman/horse/HansTest';
import {HorseVideo, HORSE_FRAMES} from './stickman/horse/HorseVideo';
import {SackVideo, sackDuration} from './sack/SackVideo';
import {MangerTest} from './manger/MangerTest';
import {MangerThumb} from './manger/MangerThumb';
import {MangerThumb2} from './manger/MangerThumb2';
import {JosephThumb} from './joseph/JosephThumb';
import {MangerVideo, mangerDuration} from './manger/MangerVideo';
import {Iota3DVideo, iota3dDuration} from './iota3d/Iota3DVideo';
import {PoseSheet} from './moral/PoseSheet';
import {ExpressionSheet, GestureSheet} from './sheets/ReferenceSheets';
import {CellTest, ChurchDollyTest} from './sets/SetTests';
import {MoralV2Video, moral2Duration} from './moral/MoralV2Video';
import {JonahCode, jonahCodeDuration} from './jonah/JonahCode';
import {JonahT1, JonahT2, JonahT3, JonahT4, JonahT5} from './JonahThumbs';
import {BeardSheet, CostumeSheet, HeadShapes, PoseTest, TurnTest} from './StyleLab';
import {MonkStudy} from './experiments/MonkStudy';
import {Episode1, episode1Duration} from './Episode1';
import {CanonVideo, canonDuration} from './canon/CanonVideo';
import {PrayerVideo, prayerDuration} from './prayer/PrayerVideo';
import {WarVideo, warDuration} from './war/WarVideo';
import {WarThumbA, WarThumbB} from './war/WarThumb';
import {TrinityDoveTest} from './trinity/TrinityTests';
import {TrinityVideo, trinityDuration} from './trinity/TrinityVideo';
import {MomentVideo, momentDuration} from './moment/MomentVideo';
import {JosephVideo, josephDuration} from './joseph/JosephVideo';
import {ForgiveVideo, forgiveDuration} from './forgive/ForgiveVideo';
import {KingRebuild, KR_FRAMES} from './forgive/v11/KingRebuild';
import {ForgiveThumb} from './forgive/ForgiveThumb';
import {ForgiveThumb2} from './forgive/ForgiveThumb2';
import {UnforgivableThumb} from './unforgivable/UnforgivableThumb';
import {UnfLookSheet, UnfHairTest, UnfShoulderHandTest} from './unforgivable/UnfLookSheet';
import {UnforgivableVideo, unforgivableDuration} from './unforgivable/UnforgivableVideo';
import {HellVideo, hellDuration} from './hell/HellVideo';
import {WmVideo, wmDuration} from './wisemen/WmVideo';
import {XmVideo, xmDuration} from './christmas/XmVideo';
import {SantaVideo, santaDuration} from './santa/SantaVideo';
import {GoliathVideo, goliathDuration} from './goliath/GoliathVideo';
import {GoliathCastSheet} from './goliath/GoliathCast';
import {GoliathVideoV3, goliathV3Duration} from './goliath/v3/GoliathVideoV3';
import {DanielVideo, danielDuration} from './daniel80/DanielVideo';
import {FurnaceVideo, FurnaceOpenAlt, furnaceDuration} from './furnace/FurnaceVideo';
import {NicholasVideo, nicholasDuration} from './nicholas/NicholasVideo';
import {NicholasSetTest} from './nicholas/NicholasSetTest';
import {NicholasThumb} from './nicholas/NicholasThumb';
import {BaptismVideo, baptismDuration} from './baptism/BaptismVideo';
import {BaptismSetTest} from './baptism/BaptismSetTest';
import {SinCompsMain} from './sin/SinRootMain';
import {SinCompsBasil} from './sin/SinRootBasil';
import {SinCompsA} from './sin/SinRootA';
import {SinCompsB} from './sin/SinRootB';
import {SinCompsC} from './sin/SinRootC';
import {SinCompsD} from './sin/SinRootD';
import {FaithCompsOpen} from './faith/FaithRootOpen';
import {FaithCompsC} from './faith/FaithRootC';
import {FaithCompsB} from './faith/FaithRootB';
import {FaithCompsD} from './faith/FaithRootD';
import {FaithCompsA} from './faith/FaithRootA';
import {FaithVideo} from './faith/FaithVideo';
import {Faith2Video} from './faith2/Faith2Video';
import {Faith2Thumb} from './faith2/Faith2Thumb';
import {EuchThumb} from './eucharist/EuchThumb';
import {EuchCompsA} from './eucharist/EuchRootA';
import {EuchCompsB} from './eucharist/EuchRootB';
import {EuchCompsC} from './eucharist/EuchRootC';
import {EuchCompsD} from './eucharist/EuchRootD';
import {CanaVideo, canaDuration} from './cana/CanaVideo';
import {GoliathThumbV3} from './goliath/v3/GoliathThumbV3';
import {GoliathVideoV4, goliathV4Duration, GoliathHookLab, GoliathV4Zones} from './goliath/v3/GoliathHookV4';
import {BrookHandTest} from './goliath/v3/BrookHandTest';
import {SantaThumb} from './santa/SantaThumb';
import {GoliathThumb} from './goliath/GoliathThumb';
import {ProVfxTest, PRO_VFX_SECTION, PRO_VFX_SECTIONS} from './fx/pro/ProVfxTest';
import {ProLookCompare, proCompareDuration} from './engine/ProLookCompare';
import {XmThumb} from './christmas/XmScenes';
import {XmThumb2} from './christmas/XmThumb2';
import {WmThumb} from './wisemen/WmScenes';
import {WmHeadTest} from './wisemen/WmHeadTest';
import {HellThumb} from './hell/HellScenes';
import {Stylized3DDemo} from './engine/Stylized3DDemo';
import {PaintedLightTest} from './engine/PaintedLightTest';
import {SignatureLookTest} from './engine/SignatureLookTest';
import {NatureKitTest} from './engine/NatureKitTest';
import {MomentV2Test} from './moment/MomentV2Test';
import {MomentThumb} from './moment/MomentScenes';
import {PolishTest} from './engine/PolishTest';
import {CinematicTest} from './engine/CinematicTest';
import {CreativeKitTest} from './creative/CreativeKitTest';
import {RigUpgradeTest} from './engine/RigUpgradeTest';
import {MotionLibrarySheet, MotionLibraryTest, sheetPages} from './engine/MotionLibraryTest';
import {FaceHairTest, ArmSideTest, EyeTurnTest} from './engine/FaceHairTest';
import {HandDefinitionTest} from './engine/HandDefinitionTest';
import {HandMasteryShapes} from './engine/HandMasteryShapes';
import {HandMasteryTest} from './engine/HandMasteryTest';
import {LampstandSwitchTest} from './engine/LampstandSwitchTest';
import {ArmSolverTest} from './engine/ArmSolverTest';
import {SpineBendTest} from './engine/SpineBendTest';
import {TurnaroundTest} from './engine/TurnaroundTest';
import {FaceConversationTest} from './engine/face/FaceConversationTest';
import {HandJobsTest} from './engine/hands/HandJobsTest';
import {ClothTest} from './engine/secondary/ClothTest';
import {ProportionTest} from './characters/ProportionTest';
import {CastSheet} from './characters/CastSheet';
import {CastSheetLate} from './characters/CastSheet';
import {DesignBible} from './characters/DesignBible';
import {LocomotionTest} from './engine/motion/LocomotionTest';
import {PeopleUpgradeSheet, PEOPLE_UPGRADE_PAGES} from './sheets/toptier/people/PeopleUpgradeSheet';
import {LookStage1Sheet} from './sheets/stage1/LookStage1Sheet';
import {LifeStage2Clip} from './sheets/stage2/LifeStage2Clip';
import {LifeStage2Walk, LifeStage2Back} from './sheets/stage2/LifeStage2Walk';
import {MouthClip, MouthShapeSheet, mouthClipFrames, type MouthClipProps} from './sheets/stage3/MouthClip';
import {PHYS_FRAMES, PhysicsClip, type PhysicsClipProps} from './sheets/stage3/PhysicsClip';
import {PicturesStage4, STAGE4_IDS} from './sheets/stage4/PicturesStage4';
import {CameraStage5, stage5Frames, type Stage5Clip} from './sheets/stage5/CameraStage5';
import {WorldStage6, stage6Frames, type Stage6Shot} from './sheets/stage6/WorldStage6';
import {PhysicsStage6, STAGE6_PHYS_FRAMES, type Stage6Phys} from './sheets/stage6/PhysicsClips';
import {PiecesStage6} from './sheets/stage6/PiecesSheet';
import {Stage7Comps} from './sheets/stage7/Stage7Comps';
import {CameraSheetComps} from './sheets/camera/CameraSheetComps';
import {LifeEngineTest} from './engine/life/LifeEngineTest';
import {PeopleDecisionShots, PEOPLE_DECISION_DURATION} from './sheets/toptier/people/PeopleDecisionShots';
import {ProcessionWalkTest, PROCESSION_WALK_FRAMES} from './sheets/toptier/people/ProcessionWalkTest';
import {DepthWalkTest, DEPTH_WALK_FRAMES} from './sheets/toptier/people/DepthWalkTest';
import {BierProcessionTest, BIER_PROCESSION_FRAMES} from './sheets/toptier/people/BierProcessionTest';
import {TurnedStandTest} from './sheets/toptier/people/TurnedStandTest';
import {WorldsUpgradeSheet, WORLDS_UPGRADE_PAGES} from './sheets/toptier/worlds/WorldsUpgradeSheet';
import {WorldsDecisionShots, WORLD_DECISION_DURATION} from './sheets/toptier/worlds/WorldsDecisionShots';
import {WorldsLampSheet, WORLDS_LAMP_PAGES} from './sheets/toptier/worlds/WorldsLampSheet';
import {TouchTest} from './engine/contact/TouchTest';
import {StoryPoseSheet} from './engine/acting/StoryPoseSheet';
import {HeroMomentTest} from './engine/acting/HeroMomentTest';
import {PhysicsTest} from './engine/physics/PhysicsTest';
import {AnimalSheet, AnimalWalkTest} from './engine/animals/AnimalSheet';
import {HeroSetSheet} from './engine/sets/HeroSetSheet';
import {PropKitSheet} from './props/kit/PropKitSheet';
import {NatureTest} from './engine/nature/NatureTest';
import {LandscapeStills} from './engine/nature/LandscapeStills';
import {LightTest} from './engine/light/LightTest';
import {LightShots} from './engine/light/LightShots';
import {CrowdTest} from './engine/world/CrowdTest';
import {SixShotTest} from './engine/camera/SixShotTest';
import {Animatic, DEMO_PLAN} from './engine/animatic/Animatic';
import {WordsKitSheet, WordsMuteTest, WORDS_MUTE_FRAMES} from './engine/words/WordsTest';
import {SpectacleTest} from './fx/spectacle/SpectacleTest';
import {ArmRealismTest, MannerismTest} from './engine/motion/ArmRealismTest';
import {FaceActingSheet, FaceActingDemo, FACE_SHEET_PAGES} from './engine/FaceActingSheet';
import {MotionLabTest} from './engine/MotionLabTest';
import {FaceUpgradeTest} from './engine/face/FaceUpgradeTest';
import {FaceMasteryTest, FaceMasterySheet, FACE_MASTERY_PAGES} from './engine/face/FaceMasteryTest';
import {CameraUpgradeTest} from './engine/camera/CameraUpgradeTest';
import {SecondaryPhysicsTest} from './engine/secondary/SecondaryPhysicsTest';
import {MotionUpgradeTest} from './engine/motion/MotionUpgradeTest';
import {LivingWorldTest, LIVING_WORLD_FRAMES} from './engine/world/LivingWorldTest';
import {CinematographyTest, CINEMATOGRAPHY_FRAMES} from './engine/camera/CinematographyTest';
import {SoundPlannerTest, SOUND_TEST_FRAMES} from './engine/sound/SoundPlannerTest';
import {WalkStrideTest} from './engine/motion/WalkStrideTest';
import {BioBodyTest, BioFaceTest} from './engine/BiomechanicsTest';
import {PrayerPoseTest} from './prayer/PrayerTest';
import {PrayerThumb} from './prayer/PrayerThumb';
import {CanonThumb} from './canon/CanonThumb';
import {CanonThumb2} from './canon/CanonThumb2';
import {CanonThumbA, CanonThumbB, CanonThumbC} from './canon/CanonThumbs3';
import {CanonThumbA2} from './canon/CanonThumbA2';
import {BannerLamplightBible, BannerLamplit, BannerLampstand} from './brand/Banner';
import {BannerLampstand2} from './brand/Banner2';
import {BannerLampstand3, BannerLampstand4, BannerLampstand5, BannerLampstand5NoName} from './brand/Banner3';
import {ProfileLamp, ProfileLamp2, ProfileLampstand} from './brand/ProfilePic';
import {ProfileOptions, PROFILE_OPTIONS} from './brand/ProfilePic2';
import {FXCity, FXDawn, FXInterior, FXStorm} from './fx/FXLab';
import {LoreLightingLab} from './lore/LoreLightingLab';
import {LoreCastSheet} from './lore/loreCast';
import {FigTest} from './figtree/FigTest';
import {EngineTest} from './engine/EngineTest';
import {FigVideo, figDuration} from './figtree/FigVideo';
import {FPS, H, W} from './theme';
import {RainyWindowNight, RAIN_LOOP_FRAMES} from './longform/RainyWindow';
import {MAN_THUMBS} from './longform/ManThumbs';
import {OEO_PFPS} from './oneeye/OneEyePfp';
import {OneEyeBanner, OneEyeBannerNoText, OneEyeParts} from './oneeye/OneEyeBanner';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="LoreLightingLab" component={LoreLightingLab} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FigVideo" component={FigVideo} durationInFrames={figDuration} fps={FPS} width={W} height={H} />
    <Composition id="EngineTest" component={EngineTest} durationInFrames={30} fps={FPS} width={W} height={H} />
    <Composition id="FigTest" component={FigTest} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="RainyWindowNight" component={RainyWindowNight} durationInFrames={RAIN_LOOP_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="OneEyeBanner" component={OneEyeBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
    {Object.entries(OEO_PFPS).map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={800} height={800} />)}
    <Composition id="OneEyeParts" component={OneEyeParts} durationInFrames={1} fps={30} width={2400} height={1200} />
    <Composition id="OneEyeBannerNoText" component={OneEyeBannerNoText} durationInFrames={1} fps={30} width={2560} height={1440} />
    {Object.entries(MAN_THUMBS).map(([id, C]) => <Composition key={id} id={id} component={C} durationInFrames={1} fps={30} width={1280} height={720} />)}
    <Composition id="LoreCastSheet" component={LoreCastSheet} durationInFrames={3} fps={FPS} width={W} height={H} />
    <Composition id="Episode1" component={Episode1} durationInFrames={episode1Duration} fps={FPS} width={W} height={H} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FathersSheet" component={FathersSheet} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="ClipsEdit" component={ClipsEdit} durationInFrames={clipsEditDuration} fps={FPS} width={W} height={H} />
    <Composition id="ArkEdit" component={ArkEdit} durationInFrames={arkEditDuration} fps={FPS} width={W} height={H} />
    <Composition id="ArkCode" component={ArkCode} durationInFrames={arkCodeDuration} fps={FPS} width={W} height={H} />
    <Composition id="FaceStyles" component={FaceStyles} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="HeadShapes" component={HeadShapes} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="BeardSheet" component={BeardSheet} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="CostumeSheet" component={CostumeSheet} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="PoseTest" component={PoseTest} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="TurnTest" component={TurnTest} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="SignatureLooks" component={SignatureLooks} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="EyeOptions" component={EyeOptions} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="HoodSample" component={HoodSample} durationInFrames={60} fps={FPS} width={W} height={H} />
    <Composition id="ThumbnailVertical" component={ThumbnailVertical} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="ThumbnailWide" component={ThumbnailWide} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="JonahEdit" component={JonahEdit} durationInFrames={jonahEditDuration} fps={FPS} width={W} height={H} />
    <Composition id="JonahThumb" component={JonahThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="MoralV2" component={MoralV2Video} durationInFrames={moral2Duration} fps={FPS} width={W} height={H} defaultProps={{hideCaptions: false}} />
    <Composition id="PoseSheet" component={PoseSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="ExpressionSheet" component={ExpressionSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="ChurchDollyTest" component={ChurchDollyTest} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="CellTest" component={CellTest} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="GestureSheet" component={GestureSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="GodThumb" component={GodThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CanGodDie" component={GodVideo} durationInFrames={godDuration} fps={FPS} width={W} height={H} />
    <Composition id="IconTextures" component={IconTextures} durationInFrames={4} fps={FPS} width={600} height={800} />
    <Composition id="OneLetter3D" component={Iota3DVideo} durationInFrames={iota3dDuration} fps={FPS} width={W} height={H} />
    <Composition id="MangerThumb" component={MangerThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="MangerThumb2" component={MangerThumb2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JosephThumb" component={JosephThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="Manger" component={MangerVideo} durationInFrames={mangerDuration} fps={FPS} width={W} height={H} />
    <Composition id="MangerTest" component={MangerTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{part: 0}} />
    <Composition id="Sack1204" component={SackVideo} durationInFrames={sackDuration} fps={FPS} width={W} height={H} />
    <Composition id="SackThumb" component={SackThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="IotaThumb1" component={IotaThumb1} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="IotaThumb2" component={IotaThumb2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="IotaThumb3" component={IotaThumb3} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="BeardLayerTest" component={BeardLayerTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="IotaThumb4" component={IotaThumb4} durationInFrames={1} fps={FPS} width={W} height={H} />

    <Composition id="SackCastSheet" component={SackCastSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="OneLetter" component={IotaVideo} durationInFrames={iotaDuration} fps={FPS} width={W} height={H} />
    <Composition id="CanGodDie5" component={God5Video} durationInFrames={god5Duration} fps={FPS} width={W} height={H} />
    <Composition id="MoralThumb" component={MoralThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SackThumbA" component={SackThumbA} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SackThumbB" component={SackThumbB} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SackThumbC" component={SackThumbC} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SackThumbD" component={SackThumbD} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="MoralArgument" component={MoralVideo} durationInFrames={moralDuration} fps={FPS} width={W} height={H} />
    <Composition id="JonahThumbCode" component={JonahThumbCode} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JonahT1" component={JonahT1} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JonahT2" component={JonahT2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JonahT3" component={JonahT3} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JonahT4" component={JonahT4} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JonahT5" component={JonahT5} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="JonahCode" component={JonahCode} durationInFrames={jonahCodeDuration} fps={FPS} width={W} height={H} />
    <Composition id="CanonThumb" component={CanonThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CanonThumb2" component={CanonThumb2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CanonThumbA" component={CanonThumbA} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CanonThumbA2" component={CanonThumbA2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CanonThumbB" component={CanonThumbB} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="CanonThumbC" component={CanonThumbC} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="BannerLampstand" component={BannerLampstand} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerLamplit" component={BannerLamplit} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerLamplightBible" component={BannerLamplightBible} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="FXStorm" component={FXStorm} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FXDawn" component={FXDawn} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FXInterior" component={FXInterior} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FXCity" component={FXCity} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="BannerLampstand2" component={BannerLampstand2} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerLampstand3" component={BannerLampstand3} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerLampstand4" component={BannerLampstand4} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerLampstand5" component={BannerLampstand5} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="BannerLampstand5NoName" component={BannerLampstand5NoName} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="ProfileLamp" component={ProfileLamp} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="ProfileLamp2" component={ProfileLamp2} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="ProfileLampstand" component={ProfileLampstand} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="ProfileOptions" component={ProfileOptions} durationInFrames={PROFILE_OPTIONS.length} fps={FPS} width={800} height={800} />
    <Composition id="Canon" component={CanonVideo} durationInFrames={canonDuration} fps={FPS} width={W} height={H} />
    <Composition id="PrayerPoseTest" component={PrayerPoseTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="PrayerThumb" component={PrayerThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="PrayerVideo" component={PrayerVideo} durationInFrames={prayerDuration} fps={FPS} width={W} height={H} />
    <Composition id="WarVideo" component={WarVideo} durationInFrames={warDuration} fps={FPS} width={W} height={H} />
    <Composition id="WarThumbA" component={WarThumbA} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WarThumbB" component={WarThumbB} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="MomentVideo" component={MomentVideo} durationInFrames={momentDuration} fps={FPS} width={W} height={H} />
    <Composition id="JosephVideo" component={JosephVideo} durationInFrames={josephDuration} fps={FPS} width={W} height={H} />
    <Composition id="JosephVideoV3" component={JosephVideo} durationInFrames={josephDuration} fps={FPS} width={W} height={H} defaultProps={{hookV3: true}} />
    <Composition id="ForgiveVideo" component={ForgiveVideo} durationInFrames={forgiveDuration} fps={FPS} width={W} height={H} />
    {/* Ultra T34 (2026-12-20): the king's story of Forgive (15.9 to 27.9 s) rebuilt as a proof clip; the published video is untouched */}
    <Composition id="ForgiveKingRebuild" component={KingRebuild} durationInFrames={KR_FRAMES} fps={FPS} width={W} height={H} defaultProps={{captions: true, sound: true}} />
    <Composition id="ForgiveThumb" component={ForgiveThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="UnforgivableVideo" component={UnforgivableVideo} durationInFrames={unforgivableDuration} fps={FPS} width={W} height={H} />
    <Composition id="ForgiveThumb2" component={ForgiveThumb2} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="HellVideo" component={HellVideo} durationInFrames={hellDuration} fps={FPS} width={W} height={H} />
    <Composition id="HellThumb" component={HellThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WmVideo" component={WmVideo} durationInFrames={wmDuration} fps={FPS} width={W} height={H} />
    <Composition id="ProVfxTest" component={ProVfxTest} durationInFrames={PRO_VFX_SECTION * PRO_VFX_SECTIONS} fps={FPS} width={W} height={H} />
    <Composition id="XmVideo" component={XmVideo} durationInFrames={xmDuration} fps={FPS} width={W} height={H} />
    <Composition id="SantaThumb" component={SantaThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="GoliathThumb" component={GoliathThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="SantaVideo" component={SantaVideo} durationInFrames={santaDuration} fps={FPS} width={W} height={H} />
    <Composition id="GoliathVideo" component={GoliathVideo} durationInFrames={goliathDuration} fps={FPS} width={W} height={H} />
    <Composition id="GoliathVideoV3" component={GoliathVideoV3} durationInFrames={goliathV3Duration} fps={FPS} width={W} height={H} />
    <Composition id="GoliathVideoV4" component={GoliathVideoV4} durationInFrames={goliathV4Duration} fps={FPS} width={W} height={H} />
    <Composition id="GoliathV4Zones" component={GoliathV4Zones} durationInFrames={goliathV4Duration} fps={FPS} width={W} height={H} />
    <Composition id="GoliathHookLab" component={GoliathHookLab} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{cand: 'A' as const}} />
    <Composition id="DanielVideo" component={DanielVideo} durationInFrames={danielDuration} fps={FPS} width={W} height={H} />
    <Composition id="FurnaceVideo" component={FurnaceVideo} durationInFrames={furnaceDuration} fps={FPS} width={W} height={H} />
    <Composition id="NicholasSetTest" component={NicholasSetTest} durationInFrames={6} fps={FPS} width={W} height={H} />
    <Composition id="NicholasThumb" component={NicholasThumb} durationInFrames={3} fps={FPS} width={W} height={H} />
    <Composition id="NicholasVideo" component={NicholasVideo} durationInFrames={nicholasDuration} fps={FPS} width={W} height={H} defaultProps={{captions: true, sound: true, open: 'tiptoe' as const}} />
    <Composition id="BaptismSetTest" component={BaptismSetTest} durationInFrames={9} fps={FPS} width={W} height={H} />
    <Composition id="BaptismVideo" component={BaptismVideo} durationInFrames={baptismDuration} fps={FPS} width={W} height={H} defaultProps={{captions: true, sound: true, version: 1 as const}} />
    <SinCompsMain />
    <SinCompsBasil />
    <SinCompsA />
    <SinCompsB />
    <SinCompsC />
    <SinCompsD />
    <FaithCompsOpen />
    <FaithCompsC />
    <FaithCompsB />
    <FaithCompsD />
    <FaithCompsA />
    <Composition id="Faith" component={FaithVideo} durationInFrames={2772} fps={FPS} width={W} height={H} />
    <Composition id="Faith2" component={Faith2Video} durationInFrames={3555} fps={FPS} width={W} height={H} defaultProps={{captions: true, sound: true, open: 2 as const}} />
    <Composition id="Faith2Thumb" component={Faith2Thumb} durationInFrames={3} fps={FPS} width={W} height={H} />
    <Composition id="EuchThumb" component={EuchThumb} durationInFrames={3} fps={FPS} width={W} height={H} />
    <EuchCompsA />
    <EuchCompsB />
    <EuchCompsC />
    <EuchCompsD />
    <Composition id="Faith2Open1" component={Faith2Video} durationInFrames={150} fps={FPS} width={W} height={H} defaultProps={{captions: true, sound: true, open: 1 as const}} />
    <Composition id="Faith2Open3" component={Faith2Video} durationInFrames={150} fps={FPS} width={W} height={H} defaultProps={{captions: true, sound: true, open: 3 as const}} />
    <Composition id="FurnaceOpenAlt" component={FurnaceOpenAlt} durationInFrames={75} fps={FPS} width={W} height={H} defaultProps={{v: 'rope' as const}} />
    <Composition id="CanaVideo" component={CanaVideo} durationInFrames={canaDuration} fps={FPS} width={W} height={H} />
    <Composition id="BrookHandTest" component={BrookHandTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="GoliathThumbV3" component={GoliathThumbV3} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: 'd' as const}} />
    <Composition id="GoliathCastSheet" component={GoliathCastSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="ProLookCompare" component={ProLookCompare} durationInFrames={proCompareDuration} fps={FPS} width={W} height={H} defaultProps={{mode: 'split' as const, video: 'xm' as const}} />
    <Composition id="XmThumb" component={XmThumb} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: 'a'}} />
    <Composition id="XmThumb2" component={XmThumb2} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: 'd'}} />
    <Composition id="WmHeadTest" component={WmHeadTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="WmThumb" component={WmThumb} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{v: 'a'}} />
    <Composition id="UnforgivableThumb" component={UnforgivableThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="UnfLookSheet" component={UnfLookSheet} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="UnfShoulderHandTest" component={UnfShoulderHandTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="UnfHairTest" component={UnfHairTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="TrinityVideo" component={TrinityVideo} durationInFrames={trinityDuration} fps={FPS} width={W} height={H} />
    <Composition id="TrinityDoveTest" component={TrinityDoveTest} durationInFrames={30} fps={FPS} width={W} height={H} />
    <Composition id="Stylized3DDemo" component={Stylized3DDemo} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="SignatureLookTest" component={SignatureLookTest} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="PaintedLightTest" component={PaintedLightTest} durationInFrames={160} fps={FPS} width={W} height={H} />
    <Composition id="NatureKitTest" component={NatureKitTest} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="MomentThumb" component={MomentThumb} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="MomentV2Test" component={MomentV2Test} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="PolishTest" component={PolishTest} durationInFrames={210} fps={FPS} width={W} height={H} />
    <Composition id="CinematicTest" component={CinematicTest} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="CreativeKitTest" component={CreativeKitTest} durationInFrames={1110} fps={FPS} width={W} height={H} />
    <Composition id="ArmSideTest" component={ArmSideTest} durationInFrames={30} fps={FPS} width={W} height={H} />
    <Composition id="HandDefinitionTest" component={HandDefinitionTest} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="HandMasteryTest" component={HandMasteryTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0, size: 1}} />
    <Composition id="FleshHandTest" component={HandMasteryTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0, size: 1.15, flesh: true}} />
    <Composition id="FleshLimbTest" component={HandMasteryTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 2, size: 1.15, flesh: true}} />
    <Composition id="FleshHandTest2" component={HandMasteryTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 1, size: 1.15, flesh: true}} />
    <Composition id="LampstandSwitchTest" component={LampstandSwitchTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
    <Composition id="ArmSolverTest" component={ArmSolverTest} durationInFrames={180} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
    <Composition id="SpineBendTest" component={SpineBendTest} durationInFrames={210} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="TurnaroundTest" component={TurnaroundTest} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="FaceConversationTest" component={FaceConversationTest} durationInFrames={300} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="HandJobsTest" component={HandJobsTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="ClothTest" component={ClothTest} durationInFrames={180} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="ProportionTest" component={ProportionTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="CastSheet" component={CastSheet} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="CastSheetLate" component={CastSheetLate} durationInFrames={5} fps={FPS} width={W} height={H} />
      <Composition id="DesignBible" component={DesignBible} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{who: 'christ'}} />
      <Composition id="LocomotionTest" component={LocomotionTest} durationInFrames={360} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
      <Composition id="PeopleUpgradeSheet" component={PeopleUpgradeSheet} durationInFrames={PEOPLE_UPGRADE_PAGES * 100} fps={FPS} width={W} height={H} />
      <Composition id="LookStage1Sheet" component={LookStage1Sheet} durationInFrames={30} fps={FPS} width={W} height={H} defaultProps={{page: 0, sil: false, blind: false, swap: 0}} />
      <Composition id="LifeEngineTest" component={LifeEngineTest} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{page: 0 as const, plain: false}} />
      <Composition id="LifeStage2Walk" component={LifeStage2Walk} durationInFrames={150} fps={FPS} width={W} height={H} defaultProps={{view: 'side' as const, who: 'man' as const, label: true}} />
      <Composition id="LifeStage2Back" component={LifeStage2Back} durationInFrames={60} fps={FPS} width={W} height={H} defaultProps={{now: true}} />
      <Composition id="PhysicsClip" component={PhysicsClip} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{shot: 'crown', side: 'both', label: true} as PhysicsClipProps}
        calculateMetadata={({props}) => ({durationInFrames: PHYS_FRAMES[props.shot]})} />
      <Composition id="MouthShapeSheet" component={MouthShapeSheet} durationInFrames={1} fps={FPS} width={W} height={H} defaultProps={{who: 'steward' as const}} />
      <Composition id="MouthClip" component={MouthClip} durationInFrames={120} fps={FPS} width={W} height={H} defaultProps={{line: 'steward', side: 'both', label: true} as MouthClipProps}
        calculateMetadata={({props}) => ({durationInFrames: mouthClipFrames(props.line, FPS)})} />
      {/* stage 4 (picture ideas): the drawn proof. shot 'seq' = frame n draws shot n. Used by no video */}
      <Composition id="PicturesStage4" component={PicturesStage4} durationInFrames={Math.max(1, STAGE4_IDS.length)} fps={FPS} width={W} height={H} defaultProps={{shot: 'seq'}} />
      {/* stage 5 (the camera): the moving proof of the camera recipes, one comp per clip. Used by no video */}
      {([['Stage5FollowBehind', 'follow_behind'], ['Stage5FollowLead', 'follow_lead'], ['Stage5FollowBeside', 'follow_beside'], ['Stage5PullOut', 'pull_out'], ['Stage5HolySpeaks', 'holy_speaks'], ['Stage5DoorEnter', 'door_enter'],
        ['Stage5WayBehind', 'way_behind'], ['Stage5WayLead', 'way_lead'], ['Stage5WayHold', 'way_hold'], ['Stage5WayBeside', 'way_beside']] as [string, Stage5Clip][]).map(([id, clip]) => (
        <Composition key={id} id={id} component={CameraStage5} durationInFrames={stage5Frames(clip)} fps={30} width={W} height={H} defaultProps={{clip, label: false}} />
      ))}
      {/* stage 6 (backgrounds, objects and every shot): six worst shots rebuilt with the opt-in pieces, and three object-physics clips (old on top, new below). Used by no video */}
      {([['Stage6CanaFill', 'cana_fill'], ['Stage6NightRoom', 'night_room'], ['Stage6KingDawn', 'king_dawn'], ['Stage6Furnace', 'furnace_fire'], ['Stage6Elah', 'elah_two'], ['Stage6Steward', 'steward_bowl']] as [string, Stage6Shot][]).map(([id, shot]) => (
        <Composition key={id} id={id} component={WorldStage6} durationInFrames={stage6Frames(shot)} fps={30} width={W} height={H} defaultProps={{shot}} />
      ))}
      {([['Stage6PhysFire', 'fire'], ['Stage6PhysPour', 'pour'], ['Stage6PhysWeight', 'weight']] as [string, Stage6Phys][]).map(([id, clip]) => (
        <Composition key={id} id={id} component={PhysicsStage6} durationInFrames={STAGE6_PHYS_FRAMES[clip]} fps={30} width={W} height={H} defaultProps={{clip}} />
      ))}
      <Composition id="Stage6Pieces" component={PiecesStage6} durationInFrames={30} fps={30} width={W} height={H} />
      {/* stage 7 (2026-12-26), turned views: turnaround rows and proof clips for NEW videos; used by no video */}
      {Stage7Comps(Composition)}
      {CameraSheetComps(Composition)}
      <Composition id="LifeStage2Clip" component={LifeStage2Clip} durationInFrames={210} fps={FPS} width={W} height={H} defaultProps={{shot: 1, side: 'both', label: true}} />
      <Composition id="PeopleDecisionShots" component={PeopleDecisionShots} durationInFrames={PEOPLE_DECISION_DURATION} fps={FPS} width={W} height={H} />
      <Composition id="ProcessionWalkTest" component={ProcessionWalkTest} durationInFrames={PROCESSION_WALK_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="DepthWalkTest" component={DepthWalkTest} durationInFrames={DEPTH_WALK_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="BierProcessionTest" component={BierProcessionTest} durationInFrames={BIER_PROCESSION_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="TurnedStandTest" component={TurnedStandTest} durationInFrames={360} fps={FPS} width={W} height={H} />
      <Composition id="WorldsUpgradeSheet" component={WorldsUpgradeSheet} durationInFrames={WORLDS_UPGRADE_PAGES} fps={FPS} width={W} height={H} />
      <Composition id="WorldsDecisionShots" component={WorldsDecisionShots} durationInFrames={WORLD_DECISION_DURATION} fps={FPS} width={W} height={H} />
      <Composition id="WorldsLampSheet" component={WorldsLampSheet} durationInFrames={WORLDS_LAMP_PAGES} fps={FPS} width={W} height={H} />
      <Composition id="TouchTest" component={TouchTest} durationInFrames={280} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
    <Composition id="StoryPoseSheet" component={StoryPoseSheet} durationInFrames={150} fps={FPS} width={W} height={H} defaultProps={{page: 0, holy: false, sil: false, at: 'play'}} />
    <Composition id="PhysicsTest" component={PhysicsTest} durationInFrames={300} fps={FPS} width={W} height={H} defaultProps={{page: 0, slow: 1, from: 0, notes: true}} />
      <Composition id="AnimalSheet" component={AnimalSheet} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{page: 0, yaw: 38}} />
      <Composition id="AnimalWalkTest" component={AnimalWalkTest} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{animal: 'donkey', gait: 'walk', yaw: 0, slow: 1}} />
      <Composition id="HeroSetSheet" component={HeroSetSheet} durationInFrames={180} fps={30} width={1080} height={1920} defaultProps={{set: 'nazarethHouse', angle: 0, people: true, card: true}} />
      <Composition id="PropKitSheet" component={PropKitSheet} durationInFrames={120} fps={30} width={1080} height={1920} defaultProps={{mode: 'kit', page: 0, place: 'villageRoom', seed: 3, people: true}} />
      <Composition id="NatureTest" component={NatureTest} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{mode: 'sky', page: 0}} />
      <Composition id="LandscapeStills" component={LandscapeStills} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{page: 0, labels: true}} />
      <Composition id="LightTest" component={LightTest} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{page: 0}} />
      <Composition id="LightShots" component={LightShots} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{shot: 0, after: true, label: true}} />
      <Composition id="CrowdTest" component={CrowdTest} durationInFrames={300} fps={30} width={1080} height={1920} defaultProps={{page: 0, crowd: true, debug: false, label: true, seed: 7}} />
      {/* Ultra T23: six different, motivated camera moves built from the camera standard (plan: engine/camera/SixShotPlan.ts) */}
      <Composition id="SixShotTest" component={SixShotTest} durationInFrames={696} fps={30} width={1080} height={1920} defaultProps={{label: true}} />
      <Composition id="Animatic" component={Animatic} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{plan: DEMO_PLAN, guides: true}}
        calculateMetadata={({props}) => { const p = (props as {plan?: typeof DEMO_PLAN}).plan ?? DEMO_PLAN; return {durationInFrames: Math.max(1, Math.round(p.dur * p.fps)), fps: p.fps}; }} />
      <Composition id="WordsKitSheet" component={WordsKitSheet} durationInFrames={150} fps={30} width={1080} height={1920} defaultProps={{page: 0}} />
      <Composition id="WordsMuteTest" component={WordsMuteTest} durationInFrames={WORDS_MUTE_FRAMES} fps={30} width={1080} height={1920} />
      <Composition id="SpectacleTest" component={SpectacleTest} durationInFrames={156} fps={30} width={1080} height={1920} defaultProps={{page: 0, plain: false}} />
      <Composition id="HeroMomentTest" component={HeroMomentTest} durationInFrames={236} fps={FPS} width={W} height={H} defaultProps={{mode: 'both', notes: true}} />
    <Composition id="ArmRealismTest" component={ArmRealismTest} durationInFrames={90} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
    <Composition id="MannerismTest" component={MannerismTest} durationInFrames={360} fps={FPS} width={W} height={H} defaultProps={{page: 0}} />
    <Composition id="HandMasteryShapes" component={HandMasteryShapes} durationInFrames={60} fps={FPS} width={W} height={H} defaultProps={{view: 'shapes' as const}} />
    <Composition id="EyeTurnTest" component={EyeTurnTest} durationInFrames={30} fps={FPS} width={W} height={H} />
    <Composition id="FaceActingSheet" component={FaceActingSheet} durationInFrames={FACE_SHEET_PAGES} fps={FPS} width={W} height={H} />
    <Composition id="FaceActingDemo" component={FaceActingDemo} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="FaceHairTest" component={FaceHairTest} durationInFrames={30} fps={FPS} width={W} height={H} defaultProps={{clean: false}} />
    <Composition id="RigUpgradeTest" component={RigUpgradeTest} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="MotionLibrarySheet" component={MotionLibrarySheet} durationInFrames={sheetPages()} fps={FPS} width={W} height={H} defaultProps={{holy: false}} />
    <Composition id="MotionLibraryTest" component={MotionLibraryTest} durationInFrames={420} fps={FPS} width={W} height={H} />
    <Composition id="MotionLabTest" component={MotionLabTest} durationInFrames={150} fps={FPS} width={W} height={H} />
    <Composition id="FaceUpgradeTest" component={FaceUpgradeTest} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="FaceMasteryTest" component={FaceMasteryTest} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="FaceMasterySheet" component={FaceMasterySheet} durationInFrames={FACE_MASTERY_PAGES} fps={FPS} width={W} height={H} />
    <Composition id="CameraUpgradeTest" component={CameraUpgradeTest} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="SecondaryPhysicsTest" component={SecondaryPhysicsTest} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="MotionUpgradeTest" component={MotionUpgradeTest} durationInFrames={360} fps={FPS} width={W} height={H} />
    <Composition id="LivingWorldTest" component={LivingWorldTest} durationInFrames={LIVING_WORLD_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CinematographyTest" component={CinematographyTest} durationInFrames={CINEMATOGRAPHY_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="SoundPlannerTest" component={SoundPlannerTest} durationInFrames={SOUND_TEST_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="WalkStrideTest" component={WalkStrideTest} durationInFrames={420} fps={FPS} width={W} height={H} />
    <Composition id="BioBodyTest" component={BioBodyTest} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="BioFaceTest" component={BioFaceTest} durationInFrames={180} fps={FPS} width={W} height={H} />
    <Composition id="StickCast" component={StickCast} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="StickExpressions" component={StickExpressions} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StickPoses" component={StickPoses} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="StickVisemes" component={StickVisemes} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="BatsVideo" component={BatsVideo} durationInFrames={BATS_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="SurgeonVideo" component={SurgeonVideo} durationInFrames={SURGEON_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="PigVideo" component={PigVideo} durationInFrames={PIG_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="StickDemoVideo" component={StickDemoVideo} durationInFrames={DEMO_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="HorseVideo" component={HorseVideo} durationInFrames={HORSE_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="HansTest" component={HansTest} durationInFrames={60} fps={FPS} width={W} height={H} />
      <Composition id="CaptainVideo" component={CaptainVideo} durationInFrames={CAPTAIN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="StickSample" component={StickSample} durationInFrames={STICK_SAMPLE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="TBNAvatarMug" component={TBNAvatarMug} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNAvatarShrug" component={TBNAvatarShrug} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNAvatarReceipt" component={TBNAvatarReceipt} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNBanner" component={TBNBanner} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="TBNBannerGuides" component={TBNBannerGuides} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="TBNReader" component={TBNReader} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNBannerFlat" component={TBNBannerFlat} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="TBNBannerRoom" component={TBNBannerRoom} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="TBNBannerDoodles" component={TBNBannerDoodles} durationInFrames={1} fps={FPS} width={2560} height={1440} />
    <Composition id="TBNChairA" component={TBNChairA} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNChairB" component={TBNChairB} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNChairC" component={TBNChairC} durationInFrames={1} fps={FPS} width={800} height={800} />
    <Composition id="TBNFaceSheet" component={TBNFaceSheet} durationInFrames={1} fps={FPS} width={1860} height={1410} />
    <Composition id="MonkStudy" component={MonkStudy} durationInFrames={300} fps={FPS} width={W} height={H} />
    <JobsCompositions />
    <X3dCompositions />
  </>
);
