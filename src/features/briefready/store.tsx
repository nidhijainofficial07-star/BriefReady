import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { demoAnalyses, type Analysis } from "./analysis";

type Profile = {
  name: string;
  email: string;
  compact: boolean;
};

type Workspace = {
  profile: Profile;
  analyses: Analysis[];
  currentId: string;
};

type Account = Workspace & {
  id: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
};

type PersistedData = {
  version: 1;
  guest: Workspace;
  accounts: Account[];
  activeAccountId: string | null;
};

type Store = {
  analyses: Analysis[];
  current: Analysis | undefined;
  select: (id: string) => void;
  save: (analysis: Analysis) => void;
    importBackup: (backup: {
    profile: Profile;
    analyses: Analysis[];
  }) => void;
  profile: Profile;
  setProfile: (profile: Profile) => void;
  storageError: boolean;
  isReady: boolean;
  isGuest: boolean;
  isAuthenticated: boolean;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  enterGuest: () => void;
};

const STORAGE_KEY = "briefready-local-v1";
const LEGACY_KEY = "briefready-demo-v1";
const ITERATIONS = 120000;

const defaultProfile: Profile = {
  name: "Guest User",
  email: "",
  compact: false,
};

function createDefaultData(): PersistedData {
  return {
    version: 1,
    guest: {
      profile: defaultProfile,
      analyses: [],
      currentId: "",
    },
    accounts: [],
    activeAccountId: null,
  };
}

const Context = createContext<Store | undefined>(undefined);

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(value: string) {
  const bytes = new Uint8Array(
    value.match(/.{1,2}/g)?.map((part) => parseInt(part, 16)) ?? [],
  );
  return bytes;
}

async function hashPassword(password: string, saltHex: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: fromHex(saltHex),
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    key,
    256,
  );

  return toHex(bits);
}


function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeWorkspace(value: unknown): Workspace {
  const saved = isRecord(value) ? value : {};

  const profile: Profile = {
    ...defaultProfile,
    ...(isRecord(saved['profile']) ? saved['profile'] : {}),
  };

  return {
    profile,
    analyses: Array.isArray(saved['analyses']) ? saved['analyses'] : [],
    currentId:
      typeof saved['currentId'] === "string" ? saved['currentId'] : "",
  };
}

function normalizeAccount(value: unknown): Account | null {
  if (!isRecord(value)) return null;

  if (
    typeof value['id'] !== "string" ||
    typeof value['email'] !== "string" ||
    typeof value['passwordSalt'] !== "string" ||
    typeof value['passwordHash'] !== "string"
  ) {
    return null;
  }

  return {
    ...value,
    ...normalizeWorkspace(value),
    id: value['id'],
    email: value['email'],
    name: typeof value['name'] === "string" ? value['name'] : "",
    passwordSalt: value['passwordSalt'],
    passwordHash: value['passwordHash'],
  } as Account;
}



function loadInitialData(): PersistedData {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    try {
      const parsed: unknown = JSON.parse(saved);

      if (isRecord(parsed) && parsed['version'] === 1) {
        const rawAccounts = Array.isArray(parsed['accounts'])
          ? parsed['accounts']
          : [];

        // Preserve the original data before repairing malformed structures.
        const hasInvalidWorkspace =
          !isRecord(parsed['guest']) ||
          !Array.isArray(parsed['guest']['analyses']) ||
          rawAccounts.some(
            (account) =>
              !isRecord(account) ||
              !Array.isArray(account['analyses']),
          );

        if (
          hasInvalidWorkspace &&
          !localStorage.getItem(`${STORAGE_KEY}-recovery-backup`)
        ) {
          localStorage.setItem(
            `${STORAGE_KEY}-recovery-backup`,
            saved,
          );
        }

        const accounts = rawAccounts
          .map(normalizeAccount)
          .filter((account): account is Account => account !== null);

        const activeAccountId =
          typeof parsed['activeAccountId'] === "string" &&
          accounts.some(
            (account) => account.id === parsed['activeAccountId'],
          )
            ? parsed['activeAccountId']
            : null;

        return {
          version: 1,
          guest: normalizeWorkspace(parsed['guest']),
          accounts,
          activeAccountId,
        };
      }
    } catch (error) {
      console.error("Could not load saved BriefReady data:", error);
    }
  }

  const data = createDefaultData();
  const legacy = localStorage.getItem(LEGACY_KEY);

  if (legacy) {
    try {
      const old: unknown = JSON.parse(legacy);

      if (isRecord(old)) {
        data.guest = normalizeWorkspace(old);

        if (Array.isArray(old['analyses'])) {
          data.guest.analyses = old['analyses'];
        }
      }
    } catch (error) {
      console.error("Could not load legacy BriefReady data:", error);
    }
  } else {
    data.guest.analyses = demoAnalyses;
    data.guest.currentId = "demo-0";
  }

  return data;
}


export function BriefProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PersistedData>(createDefaultData);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      setData(loadInitialData());
    } catch {
      setStorageError(true);
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      setStorageError(true);
    }
  }, [data, isReady]);

  const activeAccount = data.accounts.find(
    (account) => account.id === data.activeAccountId,
  );

  const rawWorkspace = activeAccount ?? data.guest;

const workspace: Workspace = {
  ...rawWorkspace,
  analyses: Array.isArray(rawWorkspace.analyses)
    ? rawWorkspace.analyses
    : [],
};

  function updateWorkspace(update: (previous: Workspace) => Workspace) {
    setData((previous) => {
      if (previous.activeAccountId) {
        return {
          ...previous,
          accounts: previous.accounts.map((account) =>
            account.id === previous.activeAccountId
              ? { ...account, ...update(account) }
              : account,
          ),
        };
      }

      return {
        ...previous,
        guest: update(previous.guest),
      };
    });
  }

  function select(id: string) {
    updateWorkspace((previous) => ({ ...previous, currentId: id }));
  }

  function save(analysis: Analysis) {
    updateWorkspace((previous) => ({
      ...previous,
      analyses: [
        analysis,
        ...previous.analyses.filter((item) => item.id !== analysis.id),
      ],
      currentId: analysis.id,
    }));
  }

  
function importBackup(backup: {
  profile: Profile;
  analyses: Analysis[];
}) {
  if (!Array.isArray(backup.analyses)) {
    throw new Error("Invalid backup: analyses must be an array.");
  }

  updateWorkspace((previous) => ({
    ...previous,
    profile: backup.profile,
    analyses: backup.analyses,
    currentId: backup.analyses[0]?.id ?? "",
  }));
}


  function setProfile(profile: Profile) {
    updateWorkspace((previous) => ({ ...previous, profile }));
  }

  async function register(name: string, email: string, password: string) {
    if (!isReady) throw new Error("Please wait for the workspace to load.");
    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (data.accounts.some((account) => account.email === normalizedEmail)) {
      throw new Error("An account with this email already exists.");
    }

    const salt = crypto.getRandomValues(new Uint8Array(16));
    const saltHex = toHex(salt.buffer);
    const passwordHash = await hashPassword(password, saltHex);

    const account: Account = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      profile: {
        name: name.trim(),
        email: normalizedEmail,
        compact: false,
      },
      analyses: [],
      currentId: "",
      passwordSalt: saltHex,
      passwordHash,
    };

    setData((previous) => ({
      ...previous,
      accounts: [...previous.accounts, account],
      activeAccountId: account.id,
    }));
  }

  async function login(email: string, password: string) {
    if (!isReady) throw new Error("Please wait for the workspace to load.");

    const normalizedEmail = email.trim().toLowerCase();
    const account = data.accounts.find(
      (item) => item.email === normalizedEmail,
    );

    if (!account) throw new Error("Invalid email or password.");

    const attemptedHash = await hashPassword(password, account.passwordSalt);

    if (attemptedHash !== account.passwordHash) {
      throw new Error("Invalid email or password.");
    }

    setData((previous) => ({
      ...previous,
      activeAccountId: account.id,
    }));
  }

  function logout() {
    setData((previous) => ({
      ...previous,
      activeAccountId: null,
    }));
  }

  function enterGuest() {
    setData((previous) => ({
      ...previous,
      activeAccountId: null,
    }));
  }

    return (
    <Context.Provider
      value={{
        analyses: workspace.analyses,
        current: workspace.analyses.find(
          (a) => a.id === workspace.currentId,
        ),
        select,
        save,
        importBackup,
        profile: workspace.profile,
        setProfile,
        storageError,
        isReady,
        isGuest: !data.activeAccountId,
        isAuthenticated: !!data.activeAccountId,
        register,
        login,
        logout,
        enterGuest,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useBriefStore() {
  const store = useContext(Context);

  if (!store) {
    throw new Error("BriefReady provider is missing");
  }

  return store;
}
