const { search, hash } = window.location;
window.location.replace(`../${search}${hash.startsWith('#oku/') ? hash : '#okuyucu'}`);
