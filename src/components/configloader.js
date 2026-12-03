export const getRouterUrl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.router_url;
};
 export const getDburl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.db_url;
};

  export const getWalleturl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.wallet_url;
};
  export const getSimurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.sim_url;
};

  export const getDifferurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.Deferredurl;
};

  export const getMnpurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.Mnpurl;
             

};

 export const getFrcurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.Frcurl;
             

};

 export const getsimupgradeurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.SimUpgradeurl;
             

};
 export const getcbpeurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.Cbpurl;
};

 export const getcafeurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.Cafurl;
};
 export const getFOSurl = async () => {
  const response = await fetch('/config.json');
  if (!response.ok) {
    throw new Error(`Failed to fetch config: ${response.status}`);
  }
  const config = await response.json();
  return config.FOSurl;
};






 