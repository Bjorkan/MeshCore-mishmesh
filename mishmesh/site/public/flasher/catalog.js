export function availableVersions(releases, board, mode) {
  return releases.flatMap(release=>{
    const files=release.files.filter(f=>f.board===board&&f.mode===mode);
    const zip=files.find(f=>f.type==='flash'),uf2=files.find(f=>f.type==='download');
    return zip&&uf2?[{...release,zip:{...zip,tag:release.tag},uf2}]:[];
  });
}
