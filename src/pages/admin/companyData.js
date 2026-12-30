
const initialCompanies = [
  {
    id: "aquaheat",
    name: "AquaHeat Technologies",
    code: "CMP-001",
    category: "Geyser Manufacturer",
    email: "support@aquaheat.example",
    phone: "+91 98765 43210",
    city: "Hyderabad",
    state: "Telangana",
    address: "Madhapur, Hyderabad, Telangana",
    contactPerson: "Operations Manager",
    registeredOn: "12 March 2026",
    status: "Active",
    users: 125,
    devices: 240,
    onlineDevices: 228,
    alerts: 3,
    description: "AquaHeat Technologies is registered on GEYSERGUARD for connected geyser monitoring and safety management.",
  },
  {
    id: "thermocare",
    name: "ThermoCare Solutions",
    code: "CMP-002",
    category: "Geyser Manufacturer",
    email: "info@thermocare.example",
    phone: "+91 98765 12340",
    city: "Secunderabad",
    state: "Telangana",
    address: "Paradise Circle, Secunderabad, Telangana",
    contactPerson: "Service Administrator",
    registeredOn: "18 March 2026",
    status: "Active",
    users: 98,
    devices: 185,
    onlineDevices: 176,
    alerts: 5,
    description: "ThermoCare Solutions uses the platform to manage registered devices and review safety events.",
  },
  {
    id: "pureheat",
    name: "PureHeat Systems",
    code: "CMP-003",
    category: "Geyser Manufacturer",
    email: "contact@pureheat.example",
    phone: "+91 98765 67890",
    city: "Warangal",
    state: "Telangana",
    address: "Hanamkonda, Warangal, Telangana",
    contactPerson: "Company Administrator",
    registeredOn: "22 April 2026",
    status: "Active",
    users: 76,
    devices: 142,
    onlineDevices: 130,
    alerts: 2,
    description: "PureHeat Systems monitors its connected geyser installations through GEYSERGUARD.",
  },
  {
    id: "vertex",
    name: "Vertex Appliances",
    code: "CMP-004",
    category: "Appliance Company",
    email: "admin@vertex.example",
    phone: "+91 98765 87654",
    city: "Hyderabad",
    state: "Telangana",
    address: "Kukatpally, Hyderabad, Telangana",
    contactPerson: "Platform Coordinator",
    registeredOn: "5 May 2026",
    status: "Pending",
    users: 32,
    devices: 65,
    onlineDevices: 58,
    alerts: 1,
    description: "Vertex Appliances has submitted its company registration and is awaiting verification.",
  },
  {
    id: "safeflow",
    name: "SafeFlow Industries",
    code: "CMP-005",
    category: "Geyser Manufacturer",
    email: "hello@safeflow.example",
    phone: "+91 98765 34567",
    city: "Nizamabad",
    state: "Telangana",
    address: "Industrial Area, Nizamabad, Telangana",
    contactPerson: "Service Manager",
    registeredOn: "14 May 2026",
    status: "Inactive",
    users: 19,
    devices: 38,
    onlineDevices: 0,
    alerts: 0,
    description: "SafeFlow Industries is currently inactive on the GEYSERGUARD platform.",
  },
];

const STORAGE_KEY = "geyserguard_companies";

export const companies = initialCompanies;

export const getCompanies = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialCompanies;
  } catch {
    return initialCompanies;
  }
};

export const addCompany = (company) => {
  const currentCompanies = getCompanies();

  const updatedCompanies = [...currentCompanies, company];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedCompanies)
  );

  return updatedCompanies;
};

export const getCompanyById = (id) =>
  getCompanies().find((company) => company.id === id);
