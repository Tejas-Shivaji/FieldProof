const get = id => document.getElementById(id);
const form = get("check"), result = get("result");
async function verify(file, reference) {
  const expected = reference.trim().toLowerCase();
  if (expected && !/^[a-f0-9]{64}$/.test(expected)) throw Error("Enter exactly 64 hexadecimal characters.");
  if (file.size > 50 * 1024 * 1024) throw Error("Choose a file up to 50 MiB.");
  const bytes = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const hash = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,"0")).join("");
  return {hash, mismatch: Boolean(expected && hash !== expected)};
}
form.oninput = () => {
  result.className = "";
  result.textContent = "Ready · No uploads";
};
form.onsubmit = async event => {
  event.preventDefault();
  const file = get("file").files[0], ref = get("expected").value.trim();
  result.textContent = "Checking…";
  const controls = document.querySelectorAll("input, button");
  controls.forEach(el => el.disabled = true);
  try {
    const {hash, mismatch} = await verify(file, ref);
    result.className = mismatch ? "bad" : "";
    const status = !ref ? "Calculated SHA-256" : mismatch ? "Mismatch · Different fingerprint" : "Match · Same fingerprint";
    result.textContent = status + "\n" + hash;
  } catch (error) {
    result.className = "bad";
    result.textContent = error.message;
  } finally {
    controls.forEach(el => el.disabled = false);
  }
};
function sample(edited) {
  const data = new DataTransfer();
  data.items.add(new File([edited ? "abd" : "abc"], edited ? "edited.txt" : "original.txt"));
  get("file").files = data.files;
  get("expected").value = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
  form.requestSubmit();
}
get("same").onclick = () => sample(false);
get("edit").onclick = () => sample(true);
