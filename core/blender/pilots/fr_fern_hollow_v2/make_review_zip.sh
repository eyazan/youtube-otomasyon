#!/bin/zsh
# Bağımsız kalite incelemesi paketi. Yalnız kopyalar; kaynakları değiştirmez.
set -e
W=$HOME/yt3d-work
D=$W/fr-fern-hollow-v2
R=$W/repo
DOC=$R/docs/pilots/blender/fr-fern-hollow-v2
N=fr-fern-hollow-v2-review-2026-12-09
P=$W/$N
rm -rf $P $W/$N.zip
mkdir -p $P/01-styles $P/02-closeups $P/03-animation $P/04-storyboard $P/05-benchmark/logs \
  $P/06-assets $P/07-optimization/heatmaps $P/08-mcp/cli-logs $P/09-quality-gate $P/src

cp $D/review_README.md $P/00-README.md
cp $D/preview_small/styles_ABC.jpg $P/01-styles/
for s in A B C; do for k in hook foot; do cp $D/stills/${s}_${k}.png $P/01-styles/; done; done

cp $D/preview_small/A_foot_v4.jpg $P/02-closeups/
for k in drain rust mech; do cp $D/stills/A_${k}.png $P/02-closeups/; done
[ -f $D/preview_small/A_closeups_v3.jpg ] && cp $D/preview_small/A_closeups_v3.jpg $P/02-closeups/

cp $D/fr-fern-hollow-v2-first5s.mp4 $P/03-animation/
cp $D/preview_small/anim/contact_sheet_0.25s.jpg $P/03-animation/

cp $DOC/STORYBOARD-v2.md $P/04-storyboard/

cp $DOC/M1-BENCHMARK.md $P/05-benchmark/
cp $D/stills/log_*.json $P/05-benchmark/logs/ 2>/dev/null || true

cp $DOC/ASSETS-LICENSES.md $W/assets/licenses.json $P/06-assets/

cp $DOC/OPTIMIZATION-VERIFICATION.md $P/07-optimization/
for f in compare_geometry optim_frames glow_frames perf_generic cam_clearance; do cp $D/verify/$f.json $P/07-optimization/; done
for f in plate_compare before_after_f100 glow_before_after_f120 glow_before_after_f58_crop; do cp $D/verify/$f.jpg $P/07-optimization/; done
cp -R $D/verify/heat/. $P/07-optimization/heatmaps/

cp $DOC/MCP-CALLS.md $W/mcp_calls.json $D/verify/gpu_probe.log $P/08-mcp/
for l in stills_A4 bake_A anim_chunk1 anim_full anim_rerender anim_fix anim_fix2 verify_orig_render verify_perf_render bake_A_v3 verify_v3_render; do
  [ -f $D/$l.log ] && cp $D/$l.log $P/08-mcp/cli-logs/
done

cp $DOC/QUALITY-GATE-V2-RESULTS.md $D/verify/qc_technical.json $P/09-quality-gate/

cp $R/core/blender/s3d/perf.py $R/tests/blender/test_perf.py $P/src/
cp -R $R/core/blender/pilots/fr_fern_hollow_v2 $P/src/
cp $R/docs/blender/README.md $P/00-ENGINE-README.md 2>/dev/null || true

# Paket kopyalarında kullanıcı adını maskele (orijinal loglar değişmez)
LC_ALL=C sed -i '' "s#/Users/$USER#~#g; s#$USER#user#g" $P/08-mcp/cli-logs/*.log
cd $W && COPYFILE_DISABLE=1 zip -qr -X $N.zip $N
ls -l $W/$N.zip
