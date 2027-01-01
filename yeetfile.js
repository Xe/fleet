const component = "fleet-xe";
const version = yeet.getenv("HYDAELYN_VERSION") || calver.now();
const extensionRelease = { id: "hydaelyn", level: "1", scope: "system" };
const signingFingerprint = "ECF56AEB6C4ADFD41DD61083126CE15B8629A0B4";
const destination = yeet.getenv("PUBLISH") === "yes" ? "s3://xedn/hydaelyn/fleet/homelab" : null;

const fleet = readFleet("fleet.json");
const accounts = fleet.users.map(account);
const records = userdb.build({
  accounts,
  groups: [{ name: "hydaelyn-admin", gid: 59999 }],
});
const homes = accounts.map(({ homeDirectory, uid }) =>
  `d ${homeDirectory} 0700 ${uid} ${uid} -\n`
);

function build({ out }) {
  file.merge(records, `${out}/etc/userdb`);
  file.write(`${out}/etc/tmpfiles.d/hydaelyn-fleet.conf`, homes.join(""));

  const policy = `${out}/etc/hydaelyn`;
  if (fleet.automatic_reboots) file.touch(`${policy}/automatic-reboots`);
  for (const name of fleet.extensions) file.touch(`${policy}/extensions/${name}`);
}

const releases = [];
for (const goarch of ["amd64", "arm64"]) {
  const target = { version, goarch, extensionRelease };
  const image = confext.build({ ...target, name: component, platform: "linux", build });
  if (!image) continue;

  const release = sysupdate.build({
    ...target,
    component,
    image,
    signingFingerprint,
    baseURL: "https://files.xeiaso.net/hydaelyn/fleet/homelab",
    outputDir: "dist/sysupdate",
    type: "confext",
    required: true,
  });

  releases.push(release);
}

// Hydaelyn reserves the upper end of the user range for the admin group.
function account({ name, uid, keys, admin = false }) {
  if (!/^[a-z][a-z0-9_-]{0,30}$/.test(name) || ["hydaelyn-admin", "systemd-journal"].includes(name))
    throw new Error(`Invalid or reserved user: ${name}`);
  if (!Number.isInteger(uid) || uid < 20000 || uid >= 59999)
    throw new Error(`Invalid UID for ${name}`);
  if (typeof admin !== "boolean" || !Array.isArray(keys) || !keys.length)
    throw new Error(`Check admin and keys for ${name}`);

  return {
    name, uid,
    homeDirectory: `/var/home/${name}`,
    shell: "/usr/bin/bash",
    sshAuthorizedKeys: keys,
    groups: admin ? ["hydaelyn-admin", "systemd-journal"] : [],
  };
}

function readFleet(path) {
  const input = file.readJSON(path);
  const config = Array.isArray(input) ? { users: input } : input;
  const { users, extensions = [], automatic_reboots = false, ...unknown } = config;
  const supported = ["tailscale", "k3s", "gvx", "gvisor"];

  if (Object.keys(unknown).length || typeof automatic_reboots !== "boolean")
    throw new Error(`Unknown fleet settings or invalid automatic_reboots in ${path}`);
  if (!Array.isArray(users) || !users.some(user => user.admin === true))
    throw new Error("The fleet needs an administrator");
  if (!Array.isArray(extensions) || new Set(extensions).size !== extensions.length ||
      extensions.some(name => !supported.includes(name)))
    throw new Error("Duplicate or unsupported extension");

  return { users, extensions, automatic_reboots };
}

if (destination) {
  if (releases.length !== 2) throw new Error("Build both architectures before publication");
  yeet.run("./check-bootstrap");
  for (const release of releases)
    sysupdate.publish({ ...release, destination, signingFingerprint });
}
