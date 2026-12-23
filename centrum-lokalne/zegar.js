// Jeden takt na sekundę dla lokalne.js, także gdy karta jest w tle.
onmessage=()=>setTimeout(()=>postMessage(0),1000);
