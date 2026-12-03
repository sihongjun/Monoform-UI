import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  FolderTree,
  UserRound,
  Users,
} from "lucide-react";
import { Avatar, Button } from "./actions";
import { Checkbox, SearchInput } from "./forms";
import { EmptyState, Spinner } from "./feedback";
import { useControllableState } from "./hooks";
import { useLocale } from "./locale";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./overlays";
import { controlSizeClass, type ControlSize } from "./sizes";
import { cn } from "./utils";

export interface PeoplePickerPerson {
  id: string;
  name: string;
  avatarSrc?: string;
  description?: string;
  disabled?: boolean;
}

export interface PeoplePickerOrganization {
  id: string;
  name: string;
  description?: string;
  memberCount?: number;
  members?: PeoplePickerPerson[];
  children?: PeoplePickerOrganization[];
  hasMoreMembers?: boolean;
  hasMoreChildren?: boolean;
}

export interface PeoplePickerSearchResult {
  person: PeoplePickerPerson;
  organizationPath: string[];
}

export interface PeoplePickerDataSource {
  organizations: PeoplePickerOrganization[];
  loadChildren?: (
    organizationId: string,
    context: { signal: AbortSignal },
  ) => Promise<PeoplePickerOrganization[]>;
  loadMembers?: (
    organizationId: string,
    context: { signal: AbortSignal },
  ) => Promise<PeoplePickerPerson[]>;
  resolvePeople?: (
    personIds: string[],
    context: { signal: AbortSignal },
  ) => Promise<PeoplePickerPerson[]>;
  searchPeople?: (
    query: string,
    context: { signal: AbortSignal },
  ) => Promise<PeoplePickerSearchResult[]>;
}

export interface PeoplePickerBaseProps {
  data: PeoplePickerDataSource;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: ControlSize;
  name?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

export type PeoplePickerProps =
  | (PeoplePickerBaseProps & {
      mode?: "single";
      value?: string;
      defaultValue?: string;
      onValueChange?: (personId: string | undefined) => void;
    })
  | (PeoplePickerBaseProps & {
      mode: "multiple";
      value?: string[];
      defaultValue?: string[];
      maxSelected?: number;
      onValueChange?: (personIds: string[]) => void;
    });

interface LoadedData {
  children: Record<string, PeoplePickerOrganization[]>;
  members: Record<string, PeoplePickerPerson[]>;
}

interface FlatOrganization {
  organization: PeoplePickerOrganization;
  level: number;
  parents: PeoplePickerOrganization[];
}

interface SearchState {
  query: string;
  status: "idle" | "loading" | "error" | "complete";
  results: PeoplePickerSearchResult[];
}

const MOBILE_PEOPLE_PICKER_QUERY = "(max-width: 760px)";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

function uniqueIds(ids: string[]) {
  return Array.from(new Set(ids));
}

function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return (
    words.length > 1 ? `${words[0][0]}${words[1][0]}` : name.slice(0, 2)
  ).toUpperCase();
}

function findOrganization(
  organizations: PeoplePickerOrganization[],
  organizationId: string,
  getChildren: (organization: PeoplePickerOrganization) => PeoplePickerOrganization[],
): PeoplePickerOrganization | undefined {
  for (const organization of organizations) {
    if (organization.id === organizationId) return organization;
    const nested = findOrganization(
      getChildren(organization),
      organizationId,
      getChildren,
    );
    if (nested) return nested;
  }
  return undefined;
}

function flattenOrganizations(
  organizations: PeoplePickerOrganization[],
  getChildren: (organization: PeoplePickerOrganization) => PeoplePickerOrganization[],
  expanded: Set<string>,
  forceOpen = false,
) {
  const rows: FlatOrganization[] = [];
  const visit = (
    items: PeoplePickerOrganization[],
    level: number,
    parents: PeoplePickerOrganization[],
  ) => {
    items.forEach((organization) => {
      rows.push({ organization, level, parents });
      const children = getChildren(organization);
      if (children.length && (forceOpen || expanded.has(organization.id))) {
        visit(children, level + 1, [...parents, organization]);
      }
    });
  };
  visit(organizations, 1, []);
  return rows;
}

function collectKnownPeople(
  organizations: PeoplePickerOrganization[],
  getChildren: (organization: PeoplePickerOrganization) => PeoplePickerOrganization[],
  getMembers: (organization: PeoplePickerOrganization) => PeoplePickerPerson[],
) {
  const people = new Map<string, PeoplePickerPerson>();
  const visit = (items: PeoplePickerOrganization[]) => {
    items.forEach((organization) => {
      getMembers(organization).forEach((person) => people.set(person.id, person));
      visit(getChildren(organization));
    });
  };
  visit(organizations);
  return people;
}

function searchKnownPeople(
  organizations: PeoplePickerOrganization[],
  query: string,
  getChildren: (organization: PeoplePickerOrganization) => PeoplePickerOrganization[],
  getMembers: (organization: PeoplePickerOrganization) => PeoplePickerPerson[],
) {
  const normalized = query.trim().toLocaleLowerCase();
  const results = new Map<string, PeoplePickerSearchResult>();
  if (!normalized) return [];

  const visit = (items: PeoplePickerOrganization[], parents: string[]) => {
    items.forEach((organization) => {
      const path = [...parents, organization.name];
      getMembers(organization).forEach((person) => {
        const matches =
          person.name.toLocaleLowerCase().includes(normalized) ||
          person.description?.toLocaleLowerCase().includes(normalized);
        if (matches && !results.has(person.id)) {
          results.set(person.id, { person, organizationPath: path });
        }
      });
      visit(getChildren(organization), path);
    });
  };

  visit(organizations, []);
  return Array.from(results.values());
}

function collectKnownOrganizationPeople(
  organization: PeoplePickerOrganization,
  getChildren: (organization: PeoplePickerOrganization) => PeoplePickerOrganization[],
  getMembers: (organization: PeoplePickerOrganization) => PeoplePickerPerson[],
) {
  const people = new Map<string, PeoplePickerPerson>();
  const visit = (current: PeoplePickerOrganization) => {
    getMembers(current).forEach((person) => people.set(person.id, person));
    getChildren(current).forEach(visit);
  };
  visit(organization);
  return Array.from(people.values());
}

function PersonIdentity({
  person,
  path,
}: {
  person: PeoplePickerPerson;
  path?: string[];
}) {
  return (
    <>
      <Avatar src={person.avatarSrc} alt="" fallback={initials(person.name)} size="sm" />
      <span className="mf-people-picker__person-copy">
        <strong>{person.name}</strong>
        {person.description || path?.length ? (
          <small>
            {[person.description, path?.join(" / ")].filter(Boolean).join(" · ")}
          </small>
        ) : null}
      </span>
    </>
  );
}

function PeoplePickerOption({
  person,
  path,
  selected,
  multiple,
  onSelect,
  onKeyDown,
  disabled,
}: {
  person: PeoplePickerPerson;
  path?: string[];
  selected: boolean;
  multiple: boolean;
  onSelect: (selected: boolean) => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  disabled?: boolean;
}) {
  if (multiple) {
    return (
      <Checkbox
        className={cn("mf-people-picker__person", selected && "is-selected")}
        checked={selected}
        disabled={disabled || person.disabled}
        data-people-picker-option
        onKeyDown={onKeyDown}
        onCheckedChange={(checked) => onSelect(checked === true)}
      >
        <PersonIdentity person={person} path={path} />
      </Checkbox>
    );
  }

  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      className={cn("mf-people-picker__person", selected && "is-selected")}
      disabled={disabled || person.disabled}
      data-people-picker-option
      onKeyDown={onKeyDown}
      onClick={() => onSelect(true)}
    >
      <PersonIdentity person={person} path={path} />
      {selected ? <Check size={14} aria-hidden="true" /> : null}
    </button>
  );
}

export function PeoplePicker(props: PeoplePickerProps) {
  const {
    data,
    placeholder,
    searchPlaceholder,
    emptyMessage,
    disabled,
    invalid,
    size,
    name,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    "aria-label": ariaLabel,
    "aria-describedby": ariaDescribedBy,
  } = props;
  const { messages } = useLocale();
  const labels = messages.peoplePicker;
  const isMultiple = props.mode === "multiple";
  const isMobile = useMediaQuery(MOBILE_PEOPLE_PICKER_QUERY);
  const treeId = useId();
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [uncontrolledSingle, setUncontrolledSingle] = useState(
    props.mode === "multiple" ? undefined : props.defaultValue,
  );
  const [uncontrolledMultiple, setUncontrolledMultiple] = useState<string[]>(
    props.mode === "multiple" ? uniqueIds(props.defaultValue ?? []) : [],
  );
  const committedIds = useMemo(() => {
    if (props.mode === "multiple") {
      return uniqueIds(props.value ?? uncontrolledMultiple);
    }
    const current = props.value ?? uncontrolledSingle;
    return current ? [current] : [];
  }, [props.mode, props.value, uncontrolledMultiple, uncontrolledSingle]);
  const committedKey = committedIds.join("\u0001");
  const [draftIds, setDraftIds] = useState<string[]>(committedIds);
  const selectedIds = open && isMultiple ? draftIds : committedIds;
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const [query, setQuery] = useState("");
  const [activeOrganizationId, setActiveOrganizationId] = useState<string | null>(
    data.organizations[0]?.id ?? null,
  );
  const [mobileOrganizationId, setMobileOrganizationId] = useState<string | null>(null);
  const [expandedOrganizations, setExpandedOrganizations] = useState<Set<string>>(
    () => new Set(data.organizations[0] ? [data.organizations[0].id] : []),
  );
  const [focusedOrganizationIndex, setFocusedOrganizationIndex] = useState(0);
  const organizationRefs = useRef(new Map<string, HTMLButtonElement>());
  const [loadedData, setLoadedData] = useState<LoadedData>({
    children: {},
    members: {},
  });
  const loadedDataRef = useRef(loadedData);
  loadedDataRef.current = loadedData;
  const [loadingNodes, setLoadingNodes] = useState<Set<string>>(new Set());
  const [nodeErrors, setNodeErrors] = useState<Record<string, string>>({});
  const [bulkLoadingOrganizationId, setBulkLoadingOrganizationId] = useState<
    string | null
  >(null);
  const [maxSelectedError, setMaxSelectedError] = useState(false);
  const [extraPeople, setExtraPeople] = useState<Record<string, PeoplePickerPerson>>({});
  const [searchState, setSearchState] = useState<SearchState>({
    query: "",
    status: "idle",
    results: [],
  });
  const [searchAttempt, setSearchAttempt] = useState(0);
  const loadPromisesRef = useRef(
    new Map<string, Promise<PeoplePickerOrganization[] | PeoplePickerPerson[]>>(),
  );
  const abortControllersRef = useRef(new Set<AbortController>());

  useEffect(() => {
    if (!open) setDraftIds(committedIds);
  }, [committedKey, committedIds, open]);

  useEffect(() => {
    if (!data.organizations.length) {
      setActiveOrganizationId(null);
      return;
    }
    setActiveOrganizationId((current) =>
      current &&
      findOrganization(
        data.organizations,
        current,
        (organization) =>
          loadedDataRef.current.children[organization.id] ?? organization.children ?? [],
      )
        ? current
        : data.organizations[0].id,
    );
  }, [data.organizations]);

  useEffect(
    () => () => {
      abortControllersRef.current.forEach((controller) => controller.abort());
      abortControllersRef.current.clear();
    },
    [],
  );

  const createController = useCallback(() => {
    const controller = new AbortController();
    abortControllersRef.current.add(controller);
    return controller;
  }, []);

  const releaseController = useCallback((controller: AbortController) => {
    abortControllersRef.current.delete(controller);
  }, []);

  const getChildren = useCallback(
    (organization: PeoplePickerOrganization) =>
      loadedData.children[organization.id] ?? organization.children ?? [],
    [loadedData.children],
  );

  const getMembers = useCallback(
    (organization: PeoplePickerOrganization) =>
      loadedData.members[organization.id] ?? organization.members ?? [],
    [loadedData.members],
  );

  const knownPeople = useMemo(
    () => collectKnownPeople(data.organizations, getChildren, getMembers),
    [data.organizations, getChildren, getMembers],
  );
  const allPeople = useMemo(
    () => ({ ...Object.fromEntries(knownPeople), ...extraPeople }),
    [extraPeople, knownPeople],
  );

  const setLoading = useCallback((key: string, loading: boolean) => {
    setLoadingNodes((current) => {
      const next = new Set(current);
      if (loading) next.add(key);
      else next.delete(key);
      return next;
    });
  }, []);

  const setNodeError = useCallback((key: string, error?: string) => {
    setNodeErrors((current) => {
      const next = { ...current };
      if (error) next[key] = error;
      else delete next[key];
      return next;
    });
  }, []);

  const loadMembersFor = useCallback(
    async (organization: PeoplePickerOrganization) => {
      const cached = loadedDataRef.current.members[organization.id];
      if (cached) return cached;
      if (!organization.hasMoreMembers) return organization.members ?? [];

      const promiseKey = `members:${organization.id}`;
      const existing = loadPromisesRef.current.get(promiseKey);
      if (existing) return existing as Promise<PeoplePickerPerson[]>;

      const loader = data.loadMembers;
      if (!loader) {
        const error = labels.loadError;
        setNodeError(promiseKey, error);
        throw new Error(error);
      }

      const controller = createController();
      setLoading(promiseKey, true);
      setNodeError(promiseKey);
      const promise = loader(organization.id, { signal: controller.signal })
        .then((members) => {
          setLoadedData((current) => ({
            ...current,
            members: { ...current.members, [organization.id]: members },
          }));
          return members;
        })
        .catch((error) => {
          if (!controller.signal.aborted) setNodeError(promiseKey, labels.loadError);
          throw error;
        })
        .finally(() => {
          setLoading(promiseKey, false);
          loadPromisesRef.current.delete(promiseKey);
          releaseController(controller);
        });
      loadPromisesRef.current.set(promiseKey, promise);
      return promise;
    },
    [
      createController,
      data.loadMembers,
      labels.loadError,
      releaseController,
      setLoading,
      setNodeError,
    ],
  );

  const loadChildrenFor = useCallback(
    async (organization: PeoplePickerOrganization) => {
      const cached = loadedDataRef.current.children[organization.id];
      if (cached) return cached;
      if (!organization.hasMoreChildren) return organization.children ?? [];

      const promiseKey = `children:${organization.id}`;
      const existing = loadPromisesRef.current.get(promiseKey);
      if (existing) return existing as Promise<PeoplePickerOrganization[]>;

      const loader = data.loadChildren;
      if (!loader) {
        const error = labels.loadError;
        setNodeError(promiseKey, error);
        throw new Error(error);
      }

      const controller = createController();
      setLoading(promiseKey, true);
      setNodeError(promiseKey);
      const promise = loader(organization.id, { signal: controller.signal })
        .then((children) => {
          setLoadedData((current) => ({
            ...current,
            children: { ...current.children, [organization.id]: children },
          }));
          return children;
        })
        .catch((error) => {
          if (!controller.signal.aborted) setNodeError(promiseKey, labels.loadError);
          throw error;
        })
        .finally(() => {
          setLoading(promiseKey, false);
          loadPromisesRef.current.delete(promiseKey);
          releaseController(controller);
        });
      loadPromisesRef.current.set(promiseKey, promise);
      return promise;
    },
    [
      createController,
      data.loadChildren,
      labels.loadError,
      releaseController,
      setLoading,
      setNodeError,
    ],
  );

  const collectOrganizationPeople = useCallback(
    async (
      organization: PeoplePickerOrganization,
      visited = new Set<string>(),
    ): Promise<PeoplePickerPerson[]> => {
      if (visited.has(organization.id)) return [];
      visited.add(organization.id);
      const members = await loadMembersFor(organization);
      const children = await loadChildrenFor(organization);
      const nested = await Promise.all(
        children.map((child) => collectOrganizationPeople(child, visited)),
      );
      const people = new Map<string, PeoplePickerPerson>();
      [...members, ...nested.flat()].forEach((person) => people.set(person.id, person));
      return Array.from(people.values());
    },
    [loadChildrenFor, loadMembersFor],
  );

  const resolvedIdsKey = useMemo(
    () =>
      committedIds
        .filter((personId) => !allPeople[personId])
        .sort()
        .join("\u0001"),
    [allPeople, committedIds],
  );

  useEffect(() => {
    const resolver = data.resolvePeople;
    const ids = resolvedIdsKey ? resolvedIdsKey.split("\u0001") : [];
    if (!resolver || !ids.length) return;
    const controller = createController();
    resolver(ids, { signal: controller.signal })
      .then((people) => {
        if (!controller.signal.aborted) {
          setExtraPeople((current) => {
            const next = { ...current };
            people.forEach((person) => {
              next[person.id] = person;
            });
            return next;
          });
        }
      })
      .catch(() => undefined)
      .finally(() => releaseController(controller));
    return () => controller.abort();
  }, [createController, data.resolvePeople, releaseController, resolvedIdsKey]);

  const activeOrganization = useMemo(
    () =>
      activeOrganizationId
        ? findOrganization(data.organizations, activeOrganizationId, getChildren)
        : undefined,
    [activeOrganizationId, data.organizations, getChildren],
  );
  const mobileOrganization = useMemo(
    () =>
      mobileOrganizationId
        ? findOrganization(data.organizations, mobileOrganizationId, getChildren)
        : undefined,
    [data.organizations, getChildren, mobileOrganizationId],
  );
  const detailOrganization = isMobile ? mobileOrganization : activeOrganization;
  const visibleOrganizations = useMemo(
    () => flattenOrganizations(data.organizations, getChildren, expandedOrganizations),
    [data.organizations, expandedOrganizations, getChildren],
  );
  const activeOrganizationMembers = detailOrganization
    ? getMembers(detailOrganization)
    : [];
  const activeMembersKey = detailOrganization ? `members:${detailOrganization.id}` : "";
  const activeMembersLoading = loadingNodes.has(activeMembersKey);
  const activeMembersError = nodeErrors[activeMembersKey];

  useEffect(() => {
    if (!open || !detailOrganization) return;
    void loadMembersFor(detailOrganization).catch(() => undefined);
  }, [detailOrganization, loadMembersFor, open]);

  useEffect(() => {
    if (!open || !data.organizations[0]) return;
    setExpandedOrganizations((current) => {
      if (current.size) return current;
      return new Set([data.organizations[0].id]);
    });
  }, [data.organizations, open]);

  useEffect(() => {
    const normalizedQuery = query.trim();
    const remoteSearch = data.searchPeople;
    if (!normalizedQuery || !remoteSearch) {
      setSearchState({ query: normalizedQuery, status: "idle", results: [] });
      return;
    }

    const controller = createController();
    const timeout = window.setTimeout(() => {
      setSearchState({ query: normalizedQuery, status: "loading", results: [] });
      remoteSearch(normalizedQuery, { signal: controller.signal })
        .then((results) => {
          if (controller.signal.aborted) return;
          setExtraPeople((current) => {
            const next = { ...current };
            results.forEach(({ person }) => {
              next[person.id] = person;
            });
            return next;
          });
          setSearchState({
            query: normalizedQuery,
            status: "complete",
            results,
          });
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setSearchState({
            query: normalizedQuery,
            status: "error",
            results: [],
          });
        });
    }, 200);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
      releaseController(controller);
    };
  }, [createController, data.searchPeople, query, releaseController, searchAttempt]);

  const localSearchResults = useMemo(
    () =>
      query.trim() && !data.searchPeople
        ? searchKnownPeople(data.organizations, query, getChildren, getMembers)
        : [],
    [data.organizations, data.searchPeople, getChildren, getMembers, query],
  );
  const searchResults = data.searchPeople
    ? searchState.query === query.trim()
      ? searchState.results
      : []
    : localSearchResults;
  const searchLoading =
    Boolean(data.searchPeople) &&
    Boolean(query.trim()) &&
    (searchState.status === "idle" ||
      searchState.status === "loading" ||
      searchState.query !== query.trim());
  const searchError =
    Boolean(data.searchPeople) && Boolean(query.trim()) && searchState.status === "error";

  const updateOpen = (next: boolean, preserveDraft = false) => {
    if (next) {
      if (isMultiple) setDraftIds(committedIds);
      setQuery("");
      setMaxSelectedError(false);
      if (activeOrganizationId) {
        setExpandedOrganizations((current) => {
          const nextExpanded = new Set(current);
          nextExpanded.add(activeOrganizationId);
          return nextExpanded;
        });
      }
    } else {
      setQuery("");
      setMobileOrganizationId(null);
      setMaxSelectedError(false);
      if (isMultiple && !preserveDraft) setDraftIds(committedIds);
    }
    setOpen(next);
  };

  const setCommitted = (nextIds: string[]) => {
    const next = uniqueIds(nextIds);
    if (props.mode === "multiple") {
      if (props.value === undefined) setUncontrolledMultiple(next);
      props.onValueChange?.(next);
      return;
    }
    const nextId = next[0];
    if (props.value === undefined) setUncontrolledSingle(nextId);
    props.onValueChange?.(nextId);
  };

  const selectSinglePerson = (person: PeoplePickerPerson) => {
    if (person.disabled) return;
    setCommitted([person.id]);
    updateOpen(false);
  };

  const toggleDraftPerson = (personId: string, checked: boolean) => {
    if (props.mode !== "multiple") return;
    setDraftIds((current) => {
      if (!checked) {
        setMaxSelectedError(false);
        return current.filter((id) => id !== personId);
      }
      if (props.maxSelected && current.length >= props.maxSelected) {
        setMaxSelectedError(true);
        return current;
      }
      setMaxSelectedError(false);
      return current.includes(personId) ? current : [...current, personId];
    });
  };

  const commitMultiple = () => {
    const nextIds = uniqueIds(draftIds);
    setDraftIds(nextIds);
    setCommitted(nextIds);
    updateOpen(false, true);
  };

  const clearSelection = () => {
    if (isMultiple) {
      setDraftIds([]);
      setMaxSelectedError(false);
      return;
    }
    setCommitted([]);
    updateOpen(false);
  };

  const toggleOrganization = async (organization: PeoplePickerOrganization) => {
    const children = getChildren(organization);
    const isExpanded = expandedOrganizations.has(organization.id);
    if (!isExpanded && !children.length && organization.hasMoreChildren) {
      try {
        await loadChildrenFor(organization);
      } catch {
        return;
      }
    }
    setExpandedOrganizations((current) => {
      const next = new Set(current);
      if (next.has(organization.id)) next.delete(organization.id);
      else next.add(organization.id);
      return next;
    });
  };

  const activateOrganization = (organization: PeoplePickerOrganization) => {
    setActiveOrganizationId(organization.id);
    if (isMobile) setMobileOrganizationId(organization.id);
    void loadMembersFor(organization).catch(() => undefined);
  };

  const organizationSelectionState = (
    organization: PeoplePickerOrganization,
  ): boolean | "indeterminate" => {
    const people = collectKnownOrganizationPeople(organization, getChildren, getMembers);
    const selected = people.filter((person) => selectedSet.has(person.id));
    if (!people.length || !selected.length) return false;
    return selected.length === people.length ? true : "indeterminate";
  };

  const updateOrganizationSelection = async (
    organization: PeoplePickerOrganization,
    checked: boolean,
  ) => {
    if (props.mode !== "multiple" || bulkLoadingOrganizationId) return;
    setBulkLoadingOrganizationId(organization.id);
    try {
      const people = await collectOrganizationPeople(organization);
      const ids = people.filter((person) => !person.disabled).map((person) => person.id);
      const current = new Set(draftIds);
      if (checked) {
        ids.forEach((id) => current.add(id));
      } else {
        ids.forEach((id) => current.delete(id));
      }
      const next = Array.from(current);
      if (checked && props.maxSelected && next.length > props.maxSelected) {
        setMaxSelectedError(true);
        return;
      }
      setMaxSelectedError(false);
      setDraftIds(next);
    } catch {
      // The affected organization displays its own retryable error state.
    } finally {
      setBulkLoadingOrganizationId(null);
    }
  };

  const focusOrganization = (index: number) => {
    const bounded = Math.min(
      Math.max(index, 0),
      Math.max(visibleOrganizations.length - 1, 0),
    );
    setFocusedOrganizationIndex(bounded);
    const row = visibleOrganizations[bounded];
    if (row) organizationRefs.current.get(row.organization.id)?.focus();
  };

  const handleOrganizationKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    row: FlatOrganization,
    index: number,
  ) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusOrganization(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusOrganization(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusOrganization(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusOrganization(visibleOrganizations.length - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      if (!expandedOrganizations.has(row.organization.id)) {
        void toggleOrganization(row.organization);
      }
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      if (expandedOrganizations.has(row.organization.id)) {
        void toggleOrganization(row.organization);
      }
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activateOrganization(row.organization);
    }
  };

  const handlePersonOptionKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const list = event.currentTarget.closest(".mf-people-picker__people-list");
    if (!list) return;
    const items = Array.from(
      list.querySelectorAll<HTMLElement>("[data-people-picker-option]"),
    ).filter((item) => !item.hasAttribute("disabled"));
    if (!items.length) return;
    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex = currentIndex;
    if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    else if (event.key === "ArrowDown")
      nextIndex = Math.min(currentIndex + 1, items.length - 1);
    else if (event.key === "ArrowUp") nextIndex = Math.max(currentIndex - 1, 0);
    items[nextIndex]?.focus();
  };

  const selectedPeople = selectedIds
    .map((personId) => allPeople[personId])
    .filter((person): person is PeoplePickerPerson => Boolean(person));
  const summaryLabel = isMultiple
    ? selectedIds.length
      ? labels.selectedCount(selectedIds.length)
      : (placeholder ?? labels.selectPeople)
    : (selectedPeople[0]?.name ?? placeholder ?? labels.selectPerson);

  const renderOrganizationTree = (includeSearch = true) => (
    <div className="mf-people-picker__organization-pane">
      {includeSearch ? (
        <div className="mf-people-picker__pane-heading">
          <span>{labels.organizations}</span>
          <FolderTree size={14} aria-hidden="true" />
        </div>
      ) : null}
      <div
        id={`${treeId}-tree`}
        className="mf-people-picker__tree"
        role="tree"
        aria-label={labels.organizations}
      >
        {visibleOrganizations.length ? (
          visibleOrganizations.map((row, index) => {
            const children = getChildren(row.organization);
            const canExpand = Boolean(
              children.length || row.organization.hasMoreChildren,
            );
            const isExpanded = expandedOrganizations.has(row.organization.id);
            const isActive = activeOrganizationId === row.organization.id;
            const loading = loadingNodes.has(`children:${row.organization.id}`);
            const selectionState =
              props.mode === "multiple"
                ? organizationSelectionState(row.organization)
                : false;

            return (
              <div
                key={row.organization.id}
                role="treeitem"
                aria-level={row.level}
                aria-expanded={canExpand ? isExpanded : undefined}
                aria-selected={isActive}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "mf-people-picker__organization-row",
                  isActive && "is-active",
                )}
                style={{ "--mf-people-picker-level": row.level - 1 } as CSSProperties}
              >
                {props.mode === "multiple" ? (
                  <Checkbox
                    checked={selectionState}
                    disabled={Boolean(disabled || bulkLoadingOrganizationId)}
                    aria-label={labels.selectOrganization(row.organization.name)}
                    onCheckedChange={(checked) => {
                      void updateOrganizationSelection(
                        row.organization,
                        checked === true,
                      );
                    }}
                  />
                ) : null}
                <button
                  ref={(element) => {
                    if (element) {
                      organizationRefs.current.set(row.organization.id, element);
                    } else {
                      organizationRefs.current.delete(row.organization.id);
                    }
                  }}
                  type="button"
                  tabIndex={focusedOrganizationIndex === index ? 0 : -1}
                  className="mf-people-picker__organization-main"
                  onFocus={() => setFocusedOrganizationIndex(index)}
                  onClick={() => activateOrganization(row.organization)}
                  onKeyDown={(event) => handleOrganizationKeyDown(event, row, index)}
                >
                  <span className="mf-people-picker__organization-copy">
                    <strong>{row.organization.name}</strong>
                    {row.organization.description ||
                    row.organization.memberCount !== undefined ? (
                      <small>
                        {[
                          row.organization.description,
                          row.organization.memberCount !== undefined
                            ? labels.memberCount(row.organization.memberCount)
                            : undefined,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </small>
                    ) : null}
                  </span>
                </button>
                {bulkLoadingOrganizationId === row.organization.id ? (
                  <Spinner size="sm" label={labels.loadingMembers} />
                ) : canExpand ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    className={cn(
                      "mf-people-picker__organization-toggle",
                      isExpanded && "is-expanded",
                    )}
                    aria-label={
                      isExpanded
                        ? labels.collapseOrganization(row.organization.name)
                        : labels.expandOrganization(row.organization.name)
                    }
                    onClick={() => void toggleOrganization(row.organization)}
                  >
                    {loading ? (
                      <Spinner size="sm" />
                    ) : (
                      <ChevronRight size={14} aria-hidden="true" />
                    )}
                  </button>
                ) : (
                  <span className="mf-people-picker__organization-toggle is-empty" />
                )}
                {nodeErrors[`children:${row.organization.id}`] ? (
                  <span
                    className="mf-people-picker__organization-error"
                    title={nodeErrors[`children:${row.organization.id}`]}
                  >
                    <AlertCircle size={13} aria-hidden="true" />
                  </span>
                ) : null}
              </div>
            );
          })
        ) : (
          <EmptyState
            icon={<FolderTree size={20} aria-hidden="true" />}
            title={labels.noOrganizations}
          />
        )}
      </div>
    </div>
  );

  const renderPersonList = (
    people: PeoplePickerPerson[],
    paths?: string[][],
    emptyTitle = labels.noPeople,
  ) => {
    if (!people.length) {
      return (
        <EmptyState
          icon={<Users size={21} aria-hidden="true" />}
          title={emptyMessage ?? emptyTitle}
        />
      );
    }
    return (
      <div
        className="mf-people-picker__people-list"
        role={isMultiple ? "group" : "listbox"}
        aria-label={labels.members}
      >
        {people.map((person, index) => (
          <PeoplePickerOption
            key={`${person.id}-${index}`}
            person={person}
            path={paths?.[index]}
            selected={selectedSet.has(person.id)}
            multiple={isMultiple}
            disabled={disabled}
            onKeyDown={handlePersonOptionKeyDown}
            onSelect={(checked) => {
              if (isMultiple) toggleDraftPerson(person.id, checked);
              else selectSinglePerson(person);
            }}
          />
        ))}
      </div>
    );
  };

  const renderSearchResults = () => {
    if (searchLoading) {
      return (
        <div className="mf-people-picker__status">
          <Spinner label={labels.searchingPeople} />
          <span>{labels.searchingPeople}</span>
        </div>
      );
    }
    if (searchError) {
      return (
        <EmptyState
          icon={<AlertCircle size={21} aria-hidden="true" />}
          title={labels.searchError}
          action={
            <Button size="sm" onClick={() => setSearchAttempt((value) => value + 1)}>
              {labels.retry}
            </Button>
          }
        />
      );
    }
    return renderPersonList(
      searchResults.map((result) => result.person),
      searchResults.map((result) => result.organizationPath),
      labels.noSearchResults,
    );
  };

  const renderDetail = () => {
    if (query.trim()) return renderSearchResults();
    if (!detailOrganization) {
      return (
        <EmptyState
          icon={<FolderTree size={21} aria-hidden="true" />}
          title={labels.noOrganizations}
        />
      );
    }
    if (activeMembersLoading && !activeOrganizationMembers.length) {
      return (
        <div className="mf-people-picker__status">
          <Spinner label={labels.loadingMembers} />
          <span>{labels.loadingMembers}</span>
        </div>
      );
    }
    if (activeMembersError) {
      return (
        <EmptyState
          icon={<AlertCircle size={21} aria-hidden="true" />}
          title={labels.loadError}
          action={
            <Button
              size="sm"
              onClick={() => {
                void loadMembersFor(detailOrganization)
                  .then(() => setNodeError(activeMembersKey))
                  .catch(() => undefined);
              }}
            >
              {labels.retry}
            </Button>
          }
        />
      );
    }
    return renderPersonList(activeOrganizationMembers, undefined, labels.noDirectMembers);
  };

  const renderFooter = () => (
    <div className="mf-people-picker__footer">
      <div className="mf-people-picker__footer-summary">
        <span>
          {isMultiple
            ? labels.selectedCount(selectedIds.length)
            : selectedIds.length
              ? labels.singleSelected
              : labels.noneSelected}
        </span>
        {maxSelectedError && props.mode === "multiple" && props.maxSelected ? (
          <small role="alert">{labels.maxSelectedError(props.maxSelected)}</small>
        ) : null}
      </div>
      <div className="mf-people-picker__footer-actions">
        {selectedIds.length ? (
          <Button size="sm" variant="ghost" onClick={clearSelection}>
            {messages.common.clear}
          </Button>
        ) : null}
        {isMultiple ? (
          <>
            <Button size="sm" onClick={() => updateOpen(false)}>
              {labels.cancel}
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={Boolean(bulkLoadingOrganizationId)}
              onClick={commitMultiple}
            >
              {labels.done}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );

  const renderPanel = () => {
    const search = (
      <SearchInput
        autoFocus
        size={size}
        value={query}
        placeholder={searchPlaceholder ?? labels.searchPeople}
        aria-label={labels.searchPeople}
        onValueChange={setQuery}
      />
    );

    if (isMobile) {
      const isDetail = Boolean(mobileOrganizationId) && !query.trim();
      return (
        <div className="mf-people-picker__panel mf-people-picker__panel--mobile">
          <div className="mf-people-picker__drawer-header">
            {isDetail ? (
              <Button
                size="sm"
                variant="ghost"
                leadingIcon={<ChevronLeft size={14} aria-hidden="true" />}
                onClick={() => {
                  setMobileOrganizationId(null);
                  setQuery("");
                }}
              >
                {labels.back}
              </Button>
            ) : (
              <span className="mf-people-picker__drawer-title">
                <Users size={16} aria-hidden="true" />
                {labels.selectPeople}
              </span>
            )}
            {isDetail && detailOrganization ? (
              <strong>{detailOrganization.name}</strong>
            ) : null}
          </div>
          <div className="mf-people-picker__search">{search}</div>
          <div className="mf-people-picker__body">
            {isDetail ? renderDetail() : renderOrganizationTree(false)}
          </div>
          {renderFooter()}
        </div>
      );
    }

    return (
      <div className="mf-people-picker__panel">
        <div className="mf-people-picker__search">{search}</div>
        <div className="mf-people-picker__body">
          {query.trim() ? (
            renderSearchResults()
          ) : (
            <div className="mf-people-picker__browser">
              {renderOrganizationTree()}
              <div className="mf-people-picker__member-pane">
                <div className="mf-people-picker__pane-heading">
                  <span>{detailOrganization?.name ?? labels.members}</span>
                  {detailOrganization ? (
                    <small>
                      {detailOrganization.memberCount ?? activeOrganizationMembers.length}
                    </small>
                  ) : null}
                </div>
                <div className="mf-people-picker__people-region">{renderDetail()}</div>
              </div>
            </div>
          )}
        </div>
        {renderFooter()}
      </div>
    );
  };

  const trigger = (
    <button
      type="button"
      className={cn(
        "mf-people-picker__trigger",
        controlSizeClass(size),
        invalid && "mf-input--invalid",
        disabled && "is-disabled",
      )}
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={ariaLabel ? `${ariaLabel}: ${summaryLabel}` : undefined}
      aria-describedby={ariaDescribedBy}
    >
      {isMultiple ? (
        selectedPeople.length ? (
          <Avatar
            src={selectedPeople[0].avatarSrc}
            alt=""
            fallback={initials(selectedPeople[0].name)}
            size="sm"
          />
        ) : (
          <Users size={15} aria-hidden="true" />
        )
      ) : selectedPeople[0] ? (
        <Avatar
          src={selectedPeople[0].avatarSrc}
          alt=""
          fallback={initials(selectedPeople[0].name)}
          size="sm"
        />
      ) : (
        <UserRound size={15} aria-hidden="true" />
      )}
      <span
        className={cn(
          "mf-people-picker__trigger-copy",
          !selectedIds.length && "is-placeholder",
        )}
      >
        {summaryLabel}
      </span>
      <ChevronRight
        className="mf-people-picker__trigger-chevron"
        size={15}
        aria-hidden="true"
      />
    </button>
  );

  return (
    <>
      {name
        ? selectedIds.map((personId, index) => (
            <input
              key={`${personId}-${index}`}
              type="hidden"
              name={name}
              value={personId}
            />
          ))
        : null}
      {isMobile ? (
        <Drawer open={open} onOpenChange={(next) => updateOpen(next)}>
          <DrawerTrigger asChild>{trigger}</DrawerTrigger>
          <DrawerContent
            side="right"
            size="full"
            className="mf-people-picker__drawer"
            aria-label={ariaLabel ?? labels.selectPeople}
          >
            <DrawerTitle className="mf-visually-hidden">
              {ariaLabel ?? labels.selectPeople}
            </DrawerTitle>
            {renderPanel()}
          </DrawerContent>
        </Drawer>
      ) : (
        <Popover open={open} onOpenChange={(next) => updateOpen(next)}>
          <PopoverTrigger asChild>{trigger}</PopoverTrigger>
          <PopoverContent
            align="start"
            className="mf-people-picker__popover"
            aria-label={ariaLabel ?? labels.selectPeople}
          >
            {renderPanel()}
          </PopoverContent>
        </Popover>
      )}
    </>
  );
}
