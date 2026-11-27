export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type TenantScopedTable =
  | "users"
  | "permission_profiles"
  | "locations"
  | "equipment"
  | "equipment_meter_log"
  | "equipment_maintenance_log"
  | "equipment_scheduled_service"
  | "equipment_submission_link"
  | "equipment_document"
  | "transport_driver"
  | "transport_document"
  | "transport_medical_record"
  | "user_locations"
  | "visitors"
  | "worker_time_cards"
  | "worker_profiles"
  | "certification_types"
  | "certifications"
  | "lists"
  | "list_items"
  | "forms"
  | "form_sections"
  | "form_items"
  | "submissions"
  | "submission_values"
  | "signatures"
  | "submission_photos"
  | "resources"
  | "resource_sections"
  | "document_control_register"
  | "workflows"
  | "workflow_steps"
  | "workflow_conditions"
  | "workflow_runs"
  | "workflow_run_steps"
  | "follow_ups"
  | "schedules"
  | "scheduled_tasks"
  | "auto_share_recipients"
  | "notifications"
  | "company_settings"
  | "print_settings"
  | "inventory_category"
  | "inventory_item"
  | "inventory_location"
  | "inventory_movement"
  | "inventory_transfer"
  | "inventory_count"
  | "contracted_equipment"
  | "contracted_equipment_document"
  | "contracted_equipment_certification_requirement"
  | "contracted_driver"
  | "contracted_driver_certification"
  | "contracted_driver_observation"
  | "maintenance_work_order_labour";

// What happened to a worker's latest invitation. "sent" and "link_copied" are
// written by the app; the rest arrive from Resend through /api/resend-webhook.
export type InviteDeliveryStatus =
  | "sent"
  | "link_copied"
  | "delivery_delayed"
  | "delivered"
  | "bounced"
  | "failed"
  | "complained";

type TenantScopedRow = {
  id: string;
  tenant_id: string;
  created_at: string;
  updated_at?: string;
};

type CoProjectRow = TenantScopedRow & {
  name: string;
  client_name: string | null;
  contract_number: string | null;
  original_contract_value: number;
  status: "active" | "closed";
  notes: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

type ChangeOrderRow = TenantScopedRow & {
  project_id: string;
  number: number;
  title: string;
  description: string | null;
  origin: "owner_request" | "field_condition" | "design_clarification" | "rfi" | "other";
  status: "draft" | "submitted" | "approved" | "rejected" | "void";
  schedule_impact_days: number;
  total_amount: number;
  approved_by: string | null;
  approved_at: string | null;
  approved_signer_name: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

type ChangeOrderApprovalRow = TenantScopedRow & {
  change_order_id: string;
  decision: "submitted" | "approved" | "rejected" | "reopened" | "voided";
  decided_by: string | null;
  decided_by_name: string | null;
  signer_name: string | null;
  note: string | null;
};

type ChangeOrderAttachmentRow = TenantScopedRow & {
  change_order_id: string;
  file_name: string;
  storage_path: string;
  content_type: string | null;
  file_size: number | null;
  uploaded_by: string | null;
};

type FieldTicketRow = TenantScopedRow & {
  project_id: string | null;
  title: string;
  description: string | null;
  estimated_amount: number;
  photo_path: string | null;
  status: "open" | "promoted" | "dismissed";
  change_order_id: string | null;
  submitted_by: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
};

type ChangeOrderLineRow = TenantScopedRow & {
  change_order_id: string;
  category: "labor" | "material" | "equipment" | "subcontractor" | "other";
  description: string;
  quantity: number;
  unit: string | null;
  unit_cost: number;
  amount: number;
  sort_order: number;
};

type ChangeOrderMarkupRow = TenantScopedRow & {
  change_order_id: string;
  label: string;
  percent: number | null;
  amount: number;
  sort_order: number;
};

type TransportDriverRow = TenantScopedRow & {
  user_id: string | null;
  full_name: string;
  license_number: string | null;
  license_class: string | null;
  license_expiry: string | null;
  hired_on: string | null;
  status: "active" | "inactive";
  hos_cycle: "cycle_1" | "cycle_2";
  hos_regime: "federal" | "provincial_ab";
  notes: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

type TransportDutyStatusEventRow = TenantScopedRow & {
  driver_id: string | null;
  contracted_driver_id: string | null;
  status: "off_duty" | "sleeper_berth" | "driving" | "on_duty";
  started_at: string;
  source: "manual" | "eld" | "edit" | "time_record" | "ocr";
  location: string | null;
  remark: string | null;
  created_by: string | null;
};

export type EldProvider = "motive" | "samsara" | "geotab" | "isaac";

type EldConnectionRow = TenantScopedRow & {
  provider: EldProvider;
  status: "needs_setup" | "connected" | "error" | "disconnected";
  external_account_id: string | null;
  last_synced_at: string | null;
  last_error: string | null;
  created_by: string | null;
};

type EldConnectionSecretRow = {
  connection_id: string;
  tenant_id: string;
  access_token: string | null;
  refresh_token: string | null;
  token_expires_at: string | null;
  api_key: string | null;
  created_at: string;
  updated_at: string;
};

type EldDriverLinkRow = TenantScopedRow & {
  provider: EldProvider;
  external_driver_id: string;
  /**
   * Exactly one of the own-fleet and contracted targets is set. A telematics device sits
   * in one truck, and that truck is either this company's or a hired carrier's; the
   * database enforces it (see 20260826020000).
   */
  driver_id: string | null;
  contracted_driver_id: string | null;
};

type EldVehicleLinkRow = TenantScopedRow & {
  provider: EldProvider;
  external_vehicle_id: string;
  /**
   * Exactly one of the own-fleet and contracted targets is set. A telematics device sits
   * in one truck, and that truck is either this company's or a hired carrier's; the
   * database enforces it (see 20260826020000).
   */
  equipment_id: string | null;
  contracted_equipment_id: string | null;
};

type EldDriverProfileRow = TenantScopedRow & {
  provider: EldProvider;
  external_driver_id: string;
  driver_id: string | null;
  contracted_driver_id: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  status: string | null;
  manager_name: string | null;
  manager_email: string | null;
  reported_at: string | null;
};

type EldDriverEventRow = TenantScopedRow & {
  provider: EldProvider;
  driver_id: string | null;
  contracted_driver_id: string | null;
  equipment_id: string | null;
  contracted_equipment_id: string | null;
  event_type: "speeding" | "harsh_brake" | "harsh_accel" | "collision" | "other";
  external_event_id: string | null;
  occurred_at: string;
  severity: string | null;
  value: number | null;
  label: string | null;
  description: string | null;
  location: string | null;
  payload: Json;
};

type EldDriverPerformanceRow = TenantScopedRow & {
  provider: EldProvider;
  external_driver_id: string;
  driver_id: string | null;
  contracted_driver_id: string | null;
  period_start: string | null;
  period_end: string | null;
  score: number | null;
  total_events: number | null;
  speeding_count: number | null;
  harsh_brake_count: number | null;
  harsh_accel_count: number | null;
  distance: number | null;
  drive_time_minutes: number | null;
  reported_at: string | null;
  payload: Json;
};

type EldDeviceRow = TenantScopedRow & {
  provider: EldProvider;
  external_vehicle_id: string;
  equipment_id: string | null;
  contracted_equipment_id: string | null;
  identifier: string | null;
  model: string | null;
  firmware: string | null;
  status: string | null;
  last_seen_at: string | null;
};

type EldVehicleEventRow = TenantScopedRow & {
  provider: EldProvider;
  equipment_id: string | null;
  contracted_equipment_id: string | null;
  event_type: "disconnect" | "fault_code";
  external_event_id: string | null;
  code: string | null;
  label: string | null;
  description: string | null;
  severity: string | null;
  occurred_at: string;
  payload: Json;
};

type TransportDocumentRow = TenantScopedRow & {
  registry_key: string;
  slot_key: string;
  scope: "company" | "driver" | "vehicle" | "incident" | "shipment";
  subject_id: string | null;
  title: string;
  storage_path: string | null;
  attachment_ids: string[];
  issued_date: string | null;
  expiry_date: string | null;
  status: "active" | "archived";
  notes: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

type TransportMedicalRecordRow = TenantScopedRow & {
  /** This company's own driver. Exactly one of this and contracted_driver_id is set. */
  driver_id: string | null;
  /**
   * A hired carrier's driver. They have no user account, so the "read your own file"
   * branch of the vault's authz can never match for them: capability holders only.
   */
  contracted_driver_id: string | null;
  record_type: "injury" | "medical" | "wcb" | "first_aid" | "drug_alcohol" | "other";
  title: string;
  storage_path: string | null;
  occurred_on: string | null;
  notes: string | null;
  status: "active" | "archived";
  created_by: string | null;
  deleted_at: string | null;
};

/**
 * How an inventory item is counted. Fixed per item, and mutually exclusive.
 *
 * Deliberately NOT the same axis as `equipment.tracking_mode`, which is mileage or
 * hours. The names collide; the meanings do not.
 */
export type InventoryTrackingMode = "bulk" | "serial";

/** The period a billable item's rate is charged against. Null unless the item bills. */
export type InventoryRateBasis = "day" | "week" | "month" | "each";

/**
 * Where stock can sit.
 *
 * The physical kinds are backed by something that already exists: a location, a truck in
 * equipment, or a worker. The two virtual kinds are backed by nothing and are what keep
 * the ledger honest: `transit` holds a load that has left but not arrived, and `loss`
 * absorbs damage, shrinkage, and count corrections. Virtual places are the only ones
 * that will be allowed to carry a negative balance.
 *
 * These live on `inventory_location`, NOT on `public.locations`. Locations is the
 * human-facing list of places people go, and rows nobody can visit must never reach its
 * pickers.
 */
/**
 * Why a movement happened. The endpoints say where stock went; this says why, which is
 * what makes a ledger readable a year later.
 */
export type InventoryMovementType =
  | "receive"
  | "transfer"
  | "consume"
  | "write_off"
  | "adjustment"
  | "reversal";

/** A load's lifecycle: in transit, arrived, or stood down. */
export type InventoryTransferStatus = "in_transit" | "arrived" | "cancelled";

export type InventoryLocationKind =
  | "yard"
  | "customer_site"
  | "vendor"
  | "job"
  | "vehicle"
  | "worker"
  | "transit"
  | "loss";

// Declared as standalone aliases rather than inline, so Insert and Update can be derived
// from Row without indexing back into Database from inside its own definition, which TS
// reads as a circular annotation.
type InventoryMovementRow = TenantScopedRow & {
  item_id: string;
  qty: number;
  from_location_id: string | null;
  to_location_id: string | null;
  movement_type: InventoryMovementType;
  occurred_at: string;
  note: string | null;
  client_uuid: string | null;
  transfer_id: string | null;
  created_by: string | null;
};

type InventoryTransferRow = TenantScopedRow & {
  vehicle_id: string | null;
  driver_id: string | null;
  from_location_id: string;
  to_location_id: string;
  status: InventoryTransferStatus;
  departed_at: string;
  arrived_at: string | null;
  note: string | null;
  created_by: string | null;
};

type InventoryCountRow = TenantScopedRow & {
  item_id: string;
  location_id: string;
  counted_qty: number;
  expected_qty: number;
  delta: number;
  movement_id: string | null;
  note: string | null;
  counted_at: string;
  counted_by: string | null;
};

/** No id and no tenant-scoped row shape: the key is (tenant, item, place). */
type InventoryBalanceRow = {
  tenant_id: string;
  item_id: string;
  location_id: string;
  qty: number;
  allows_negative: boolean;
  updated_at: string;
};

type InventoryLocationRow = TenantScopedRow & {
  kind: InventoryLocationKind;
  location_id: string | null;
  equipment_id: string | null;
  user_id: string | null;
  name: string | null;
  active: boolean;
  created_by: string | null;
};

type InventoryCategoryRow = TenantScopedRow & {
  name: string;
  sort_order: number;
};

type InventoryItemRow = TenantScopedRow & {
  category_id: string | null;
  name: string;
  sku: string | null;
  tracking_mode: InventoryTrackingMode;
  unit_of_measure: string;
  returnable: boolean;
  billable: boolean;
  default_rate: number | null;
  rate_basis: InventoryRateBasis | null;
  reorder_point: number | null;
  /** How many to order at a time. Used as a purchase line's starting quantity. */
  reorder_qty: number | null;
  /** Last received cost per unit, written by receiving a purchase order line. */
  unit_cost: number | null;
  equipment_id: string | null;
  notes: string | null;
  active: boolean;
  created_by: string | null;
  deleted_at: string | null;
};

/** A purchase order's place on the status ladder. See src/lib/purchasing.ts. */
export type PurchaseOrderStatus =
  | "draft"
  | "pending_approval"
  | "rejected"
  | "approved"
  | "ordered"
  | "partially_received"
  | "received"
  | "closed"
  | "cancelled";

/** stock: an inventory item; non_stock: anything else; work_order_part: reserved for work orders. */
export type PurchaseOrderLineKind = "stock" | "non_stock" | "work_order_part";

/** band: one approver from the matching band or above; sequential: every level in order. */
export type PurchaseApprovalStyle = "band" | "sequential";

/** What happened to a purchase order, as recorded in its append-only trail. */
export type PurchaseOrderEventAction =
  | "created"
  | "submitted"
  | "withdrawn"
  | "approved"
  | "rejected"
  | "ordered"
  | "order_undone"
  | "received"
  | "closed"
  | "cancelled"
  | "reopened"
  | "exported";

type SupplierRow = TenantScopedRow & {
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  account_number: string | null;
  terms_notes: string | null;
  categories: string[];
  active: boolean;
  notes: string | null;
  created_by: string | null;
};

type SupplierItemRow = TenantScopedRow & {
  supplier_id: string;
  item_id: string;
  supplier_part_number: string | null;
  pack_size: number | null;
  lead_time_days: number | null;
  last_unit_cost: number | null;
  preferred: boolean;
};

type PurchaseOrderRow = TenantScopedRow & {
  number: number;
  title: string;
  status: PurchaseOrderStatus;
  requester_id: string | null;
  location_id: string | null;
  supplier_id: string | null;
  account_code: string | null;
  /** Reserved for maintenance work orders; always null until that slice ships. */
  work_order_id: string | null;
  needed_by: string | null;
  ship_to_location_id: string | null;
  notes: string | null;
  emergency: boolean;
  discount: number;
  shipping: number;
  tax: number;
  subtotal: number;
  total: number;
  submitted_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  ordered_at: string | null;
  received_at: string | null;
  closed_at: string | null;
  cancelled_at: string | null;
  exported_at: string | null;
  created_by: string | null;
};

type PurchaseOrderLineRow = TenantScopedRow & {
  purchase_order_id: string;
  line_number: number;
  kind: PurchaseOrderLineKind;
  item_id: string | null;
  description: string;
  unit: string;
  qty_ordered: number;
  qty_received: number;
  unit_cost: number;
  line_total: number;
  account_code: string | null;
  /** For a work_order_part line: the maintenance work order part it buys. */
  work_order_part_id: string | null;
};

type PurchaseApprovalRuleRow = TenantScopedRow & {
  name: string;
  threshold: number;
  approver_user_ids: string[];
  style: PurchaseApprovalStyle;
  level: number;
  active: boolean;
  location_id: string | null;
  created_by: string | null;
};

/** One row per tenant, keyed by tenant_id, so it carries no id of its own. */
type PurchaseSettingsRow = {
  tenant_id: string;
  auto_approve_below_lowest: boolean;
  require_reject_reason: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

/** Append-only, so no updated_at. */
type PurchaseOrderEventRow = {
  id: string;
  tenant_id: string;
  purchase_order_id: string;
  action: PurchaseOrderEventAction;
  actor_user_id: string | null;
  actor_name: string | null;
  rule_id: string | null;
  level: number | null;
  reason: string | null;
  emergency: boolean;
  created_at: string;
};

type PurchaseReceiptRow = {
  id: string;
  tenant_id: string;
  purchase_order_id: string;
  received_on: string;
  received_by: string | null;
  packing_slip: string | null;
  invoice_reference: string | null;
  note: string | null;
  created_at: string;
};

type PurchaseReceiptLineRow = {
  id: string;
  tenant_id: string;
  receipt_id: string;
  purchase_order_line_id: string;
  qty: number;
  place_id: string | null;
  movement_id: string | null;
  unit_cost: number;
  created_at: string;
};

/** A maintenance work order's place on the status ladder. See src/lib/maintenance.ts. */
export type MaintenanceWorkOrderStatus =
  | "requested"
  | "approved"
  | "assigned"
  | "in_progress"
  | "on_hold"
  | "completed"
  | "closed"
  | "cancelled";

export type MaintenanceWorkOrderType = "corrective" | "preventive" | "inspection" | "project";

export type MaintenanceWorkOrderPriority = "urgent" | "high" | "normal" | "low";

/** Where a work order came from. source_id names the record (for an inspection, the form item). */
export type MaintenanceWorkOrderSource = "manual" | "follow_up" | "scheduled_service" | "service_request" | "inspection";

/** planned: listed; issued: used on the job; returned: put back; received: bought for the job. */
export type MaintenanceWorkOrderPartStatus = "planned" | "issued" | "returned" | "received";

export type MaintenanceWorkOrderCostKind = "vendor" | "other";

/** What happened to a work order, as recorded in its append-only trail. */
export type MaintenanceWorkOrderEventAction =
  | "created"
  | "approved"
  | "assigned"
  | "started"
  | "held"
  | "completed"
  | "closed"
  | "cancelled"
  | "reopened"
  | "part_issued"
  | "part_returned"
  | "cost_received";

type MaintenanceWorkOrderRow = TenantScopedRow & {
  number: number;
  title: string;
  description: string | null;
  equipment_id: string | null;
  location_id: string | null;
  type: MaintenanceWorkOrderType;
  priority: MaintenanceWorkOrderPriority;
  status: MaintenanceWorkOrderStatus;
  source: MaintenanceWorkOrderSource;
  source_id: string | null;
  follow_up_id: string | null;
  scheduled_service_id: string | null;
  submission_id: string | null;
  form_item_id: string | null;
  requester_id: string | null;
  assignee_id: string | null;
  scheduled_start: string | null;
  due_date: string | null;
  meter_at_completion: number | null;
  completion_notes: string | null;
  approved_at: string | null;
  assigned_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  completed_by: string | null;
  closed_at: string | null;
  closed_by: string | null;
  cancelled_at: string | null;
  maintenance_log_id: string | null;
  meter_log_id: string | null;
  labour_cost: number;
  parts_cost: number;
  vendor_cost: number;
  other_cost: number;
  total_cost: number;
  created_by: string | null;
};

type MaintenanceWorkOrderTaskRow = TenantScopedRow & {
  work_order_id: string;
  position: number;
  title: string;
  done: boolean;
  done_by: string | null;
  done_at: string | null;
  created_by: string | null;
};

type MaintenanceWorkOrderLabourRow = TenantScopedRow & {
  work_order_id: string;
  worker_id: string | null;
  worked_on: string;
  hours: number;
  rate: number;
  cost: number;
  note: string | null;
  client_uuid: string | null;
  created_by: string | null;
};

type MaintenanceWorkOrderPartRow = TenantScopedRow & {
  work_order_id: string;
  item_id: string | null;
  description: string;
  unit: string;
  qty: number;
  unit_cost: number;
  line_total: number;
  status: MaintenanceWorkOrderPartStatus;
  to_order: boolean;
  place_id: string | null;
  movement_id: string | null;
  return_movement_id: string | null;
  issued_at: string | null;
  issued_by: string | null;
  returned_at: string | null;
  received_at: string | null;
  created_by: string | null;
};

type MaintenanceWorkOrderCostRow = TenantScopedRow & {
  work_order_id: string;
  kind: MaintenanceWorkOrderCostKind;
  supplier_id: string | null;
  description: string;
  reference: string | null;
  amount: number;
  incurred_on: string;
  purchase_receipt_line_id: string | null;
  created_by: string | null;
};

/** Append-only, so no updated_at. */
type MaintenanceWorkOrderNoteRow = {
  id: string;
  tenant_id: string;
  work_order_id: string;
  author_id: string | null;
  author_name: string | null;
  body: string;
  created_at: string;
};

/** Append-only, so no updated_at. */
type MaintenanceWorkOrderEventRow = {
  id: string;
  tenant_id: string;
  work_order_id: string;
  action: MaintenanceWorkOrderEventAction;
  from_status: MaintenanceWorkOrderStatus | null;
  to_status: MaintenanceWorkOrderStatus | null;
  actor_user_id: string | null;
  actor_name: string | null;
  reason: string | null;
  created_at: string;
};

/**
 * What kind of thing a certification type records.
 *
 * `ticket`      a qualification the person carries anywhere: H2S Alive, First Aid, TDG.
 * `orientation` one client site's induction, which proves nothing at any other site.
 * `site_access` a badge, gate PIN or key fob.
 */
export type CertificationCategory = "ticket" | "orientation" | "site_access";

type ContractedEquipmentRow = TenantScopedRow & {
  subcontractor_id: string;
  unit_number: string;
  category: "vehicle" | "trailer";
  year: number | null;
  make: string | null;
  model_or_colour: string | null;
  vin_or_serial: string | null;
  license_plate: string | null;
  registration_province: string | null;
  owner_name: string | null;
  status: "active" | "inactive" | "terminated";
  photo_ids: string[];
  notes: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

type ContractedEquipmentDocumentRow = TenantScopedRow & {
  contracted_equipment_id: string;
  doc_type: "registration" | "insurance" | "cvip" | "permit" | "certification" | "other";
  certification_type_id: string | null;
  title: string;
  issued_date: string | null;
  /**
   * Nullable, unlike equipment_document.expiry_date. Null means no expiry is tracked for
   * this document, NOT that it is overdue: a fire extinguisher tag carrying a serial and
   * no printed date is a real record, and the not-null column on the fleet table rejected
   * 52 of them during the fleet load.
   */
  expiry_date: string | null;
  reminder_lead_days: number;
  attachment_ids: string[];
  is_active: boolean;
  created_by: string | null;
  deleted_at: string | null;
  action_metadata: Json;
};

type ContractedEquipmentCertificationRequirementRow = TenantScopedRow & {
  contracted_equipment_id: string;
  certification_type_id: string;
  created_by: string | null;
};

type ContractedDriverRow = TenantScopedRow & {
  subcontractor_id: string;
  full_name: string;
  contracted_equipment_id: string | null;
  // Contact detail, not credentials. The email is NOT a login -- a portal account is a
  // subcontractor_user row -- and neither column is unique, because small carriers
  // routinely run every driver off one office mailbox.
  email: string | null;
  phone: string | null;
  license_province: string | null;
  license_expiry: string | null;
  abstract_issued: string | null;
  abstract_expiry: string | null;
  cso_completed: string | null;
  driver_type: "contracted" | "casual";
  status: "active" | "inactive" | "terminated";
  notes: string | null;
  created_by: string | null;
  deleted_at: string | null;
  // No emergency contact and no medical information, deliberately. See the table comment
  // in 20260826010000_contracted_drivers.sql.
};

type ContractedDriverCertificationRow = TenantScopedRow & {
  contracted_driver_id: string;
  certification_type_id: string | null;
  name: string;
  issued_on: string | null;
  /** Nullable: a Common Safety Orientation and most acknowledgements never expire. */
  expires_on: string | null;
  issuing_company: string | null;
  /** Badge number, gate PIN or key fob. An identifier to read back, never computed on. */
  detail: string | null;
  attachment_path: string | null;
};

/**
 * The three identity documents that are columns on contracted_driver rather than rows in
 * contracted_driver_certification.
 */
export type ContractedDriverIdentityDocumentType = "license" | "abstract" | "cso";

/**
 * Paperwork in a driver's file that pairs with no date column and drives nothing.
 *
 * A carrier pack carries more than the three identity documents: the carrier's own hiring
 * form, a photo of a gate fob, a client's competency card for a course this tenant does
 * not track. These are filed and listed, and that is all -- see the note on
 * ContractedDriverDocumentRow.
 */
export type ContractedDriverGeneralDocumentType =
  | "personnel_file"
  | "site_access"
  | "training_record"
  | "other";

export type ContractedDriverDocumentType =
  | ContractedDriverIdentityDocumentType
  | ContractedDriverGeneralDocumentType;

export const CONTRACTED_DRIVER_GENERAL_DOCUMENT_TYPES = [
  "personnel_file",
  "site_access",
  "training_record",
  "other",
] as const;

/** How each general document type is named wherever it is shown. */
export const CONTRACTED_DRIVER_GENERAL_DOCUMENT_LABELS: Record<
  ContractedDriverGeneralDocumentType,
  { label: string; description: string }
> = {
  other: {
    label: "Other document",
    description: "Anything else in the driver's file worth keeping.",
  },
  personnel_file: {
    label: "Personnel file",
    description:
      "The carrier's own hiring paperwork. Often carries a SIN or a date of birth, so file it only when it is asked for.",
  },
  site_access: {
    label: "Site access",
    description: "A gate fob, badge or access card. The PIN or fob number belongs on the certification record.",
  },
  training_record: {
    label: "Training record",
    description: "A course certificate with no matching certification type. Filed as paper; no date is tracked from it.",
  },
};

/**
 * The scan behind a contracted driver's paperwork.
 *
 * Evidence, not the fact. For the three identity types the authoritative dates stay on
 * contracted_driver and every status calculation keeps reading them; the dates here are
 * what the document itself prints, carried so the two can be compared. Several rows of
 * one doc_type are history.
 *
 * The general types are authoritative over nothing at all. Nothing may compute a status,
 * a tone or a reminder from them: a hiring form is not evidence that anybody is
 * qualified, and a row here must never be able to turn a light green.
 */
type ContractedDriverDocumentRow = TenantScopedRow & {
  contracted_driver_id: string;
  doc_type: ContractedDriverDocumentType;
  title: string;
  issued_date: string | null;
  /** Null where the document carries no expiry: a CSO prints N/A, an abstract goes stale. */
  expiry_date: string | null;
  /** Not null: a row exists because there is a document. */
  attachment_path: string;
  created_by: string | null;
};

/** An audit is somebody watching a task; an evaluation decides what a driver may do. */
export type ContractedDriverObservationType = "audit" | "evaluation";

/** Nothing found, something written up, or the evaluation was not passed. */
export type ContractedDriverObservationOutcome = "clear" | "deficiencies" | "failed";

/** What an evaluation left the driver with at that client's site. */
export type ContractedDriverSiteAccess = "unlimited" | "limited" | "suspended";

/**
 * What a client saw a contracted driver do.
 *
 * History rather than compliance. Every row stands on its own -- unlike a certification,
 * a newer observation never supersedes an older one -- and no status calculation reads
 * this table. See the migration for why an audit that found deficiencies must not colour
 * the driver.
 */
type ContractedDriverObservationRow = TenantScopedRow & {
  contracted_driver_id: string;
  observation_type: ContractedDriverObservationType;
  /** What the client called it, in their words: "PPE audit", "Driver evaluation load". */
  title: string;
  /** The day the work was watched, not the day the report was emailed. */
  observed_on: string;
  reported_on: string | null;
  issuing_company: string | null;
  observer: string | null;
  location: string | null;
  outcome: ContractedDriverObservationOutcome;
  /** Set by an evaluation only; the database refuses it on an audit. */
  site_access: ContractedDriverSiteAccess | null;
  findings: string | null;
  action_taken: string | null;
  /** Nullable: this row is the record, so it can be written down before the PDF arrives. */
  attachment_path: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

type SubcontractorRow = TenantScopedRow & {
  legal_name: string;
  operating_name: string | null;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  nsc_number: string | null;
  wcb_account_number: string | null;
  /** Canada Post codes for the WCB boards this carrier is expected to hold clearance in. */
  wcb_jurisdictions: string[];
  cra_business_number: string | null;
  broker_name: string | null;
  broker_email: string | null;
  broker_phone: string | null;
  safety_rating: string | null;
  monitoring_status: string | null;
  carrier_profile_interval_months: number | null;
  rate_statement_interval_months: number | null;
  notes: string | null;
  active: boolean;
  created_by: string | null;
  deleted_at: string | null;
};

type SubcontractorUserRow = {
  id: string;
  email: string;
  full_name: string;
  active: boolean;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
};

type SubcontractorUserAccessRow = {
  id: string;
  subcontractor_user_id: string;
  subcontractor_id: string;
  tenant_id: string;
  allowed: boolean;
  invited_by: string | null;
  invited_at: string;
  created_at: string;
  updated_at: string;
};

type SubcontractorAuditLogRow = {
  id: string;
  tenant_id: string | null;
  subcontractor_id: string | null;
  subcontractor_user_id: string | null;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

type SubcontractorRequirementSettingRow = TenantScopedRow & {
  slot_key: string;
  enabled: boolean;
  required: boolean;
  minimum_coverage_amount: number | null;
  reminder_lead_days: number | null;
  interval_months: number | null;
};

type SubcontractorDocumentRow = TenantScopedRow & {
  subcontractor_id: string;
  slot_key: string;
  title: string | null;
  storage_path: string | null;
  document_number: string | null;
  insurer: string | null;
  coverage_amount: number | null;
  deductible_amount: number | null;
  additional_insured: boolean | null;
  issued_date: string | null;
  expiry_date: string | null;
  due_date: string | null;
  reminder_lead_days: number;
  fields: Record<string, string | null>;
  review_status: "pending" | "approved" | "rejected";
  reviewed_by: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  superseded_by_id: string | null;
  submitted_by_subcontractor_user: string | null;
  created_by: string | null;
  deleted_at: string | null;
};

export type Database = {
  public: {
    Tables: {
      subcontractor: {
        Row: SubcontractorRow;
        Insert: Partial<SubcontractorRow> & Pick<SubcontractorRow, "tenant_id" | "legal_name">;
        Update: Partial<SubcontractorRow>;
        Relationships: [];
      };
      subcontractor_user: {
        Row: SubcontractorUserRow;
        Insert: Partial<SubcontractorUserRow> & Pick<SubcontractorUserRow, "id" | "email" | "full_name">;
        Update: Partial<SubcontractorUserRow>;
        Relationships: [];
      };
      subcontractor_user_access: {
        Row: SubcontractorUserAccessRow;
        Insert: Partial<SubcontractorUserAccessRow> &
          Pick<SubcontractorUserAccessRow, "subcontractor_user_id" | "subcontractor_id" | "tenant_id">;
        Update: Partial<SubcontractorUserAccessRow>;
        Relationships: [];
      };
      subcontractor_audit_log: {
        Row: SubcontractorAuditLogRow;
        Insert: Partial<SubcontractorAuditLogRow> & Pick<SubcontractorAuditLogRow, "action">;
        Update: Partial<SubcontractorAuditLogRow>;
        Relationships: [];
      };
      subcontractor_requirement_setting: {
        Row: SubcontractorRequirementSettingRow;
        Insert: Partial<SubcontractorRequirementSettingRow> &
          Pick<SubcontractorRequirementSettingRow, "tenant_id" | "slot_key">;
        Update: Partial<SubcontractorRequirementSettingRow>;
        Relationships: [];
      };
      subcontractor_document: {
        Row: SubcontractorDocumentRow;
        Insert: Partial<SubcontractorDocumentRow> &
          Pick<SubcontractorDocumentRow, "tenant_id" | "subcontractor_id" | "slot_key">;
        Update: Partial<SubcontractorDocumentRow>;
        Relationships: [];
      };
      tenants: {
        Row: {
          id: string;
          name: string;
          slug: string;
          consultant_access_revoked: boolean;
          document_control_enabled: boolean;
          transport_enabled: boolean;
          cor_enabled: boolean;
          cor_certifying_partner: string;
          change_orders_enabled: boolean;
          daily_inspection_enabled: boolean;
          trades_enabled: boolean;
          gc_enabled: boolean;
          inventory_enabled: boolean;
          purchasing_enabled: boolean;
          maintenance_enabled: boolean;
          subcontractors_enabled: boolean;
          demo_mode: boolean;
          demo_uploads_enabled: boolean;
          default_labor_rate: number;
          country: "CA" | "US";
          emr_rate: number | null;
          emr_year: number | null;
          safety_fitness_cert_number: string | null;
          safety_fitness_expires_on: string | null;
          subscription_status: "trial" | "active" | "past_due" | "cancelled" | "expired";
          plan: "core" | "operations" | "pro" | "carrier" | "standalone";
          standalone_modules: string[];
          trial_ends_at: string | null;
          current_period_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["tenants"]["Row"]> & Pick<Database["public"]["Tables"]["tenants"]["Row"], "name" | "slug">;
        Update: Partial<Database["public"]["Tables"]["tenants"]["Row"]>;
        Relationships: [];
      };
      trade_customer: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          contact_name: string | null;
          email: string | null;
          phone: string | null;
          billing_address: string | null;
          notes: string | null;
          status: "active" | "archived";
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_customer"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_customer"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_customer"]["Row"]>;
        Relationships: [];
      };
      trade_service_address: {
        Row: {
          id: string;
          tenant_id: string;
          customer_id: string;
          label: string | null;
          line1: string;
          line2: string | null;
          city: string | null;
          region: string | null;
          postal_code: string | null;
          is_primary: boolean;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_service_address"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_service_address"]["Row"], "tenant_id" | "customer_id" | "line1">;
        Update: Partial<Database["public"]["Tables"]["trade_service_address"]["Row"]>;
        Relationships: [];
      };
      trade_work_order: {
        Row: {
          id: string;
          tenant_id: string;
          customer_id: string;
          service_address_id: string | null;
          title: string;
          work_type: "service_call" | "project";
          status: "open" | "scheduled" | "in_progress" | "completed" | "cancelled";
          assigned_user_id: string | null;
          scheduled_start: string | null;
          scheduled_end: string | null;
          description: string | null;
          signed_off_name: string | null;
          signed_off_signature_path: string | null;
          signed_off_at: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order"]["Row"], "tenant_id" | "customer_id" | "title">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order"]["Row"]>;
        Relationships: [];
      };
      trade_price_book_item: {
        Row: {
          id: string;
          tenant_id: string;
          code: string | null;
          name: string;
          description: string | null;
          category: string | null;
          tier: "good" | "better" | "best" | "standard";
          unit: string | null;
          unit_price: number;
          active: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_price_book_item"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_price_book_item"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_price_book_item"]["Row"]>;
        Relationships: [];
      };
      trade_work_order_line: {
        Row: {
          id: string;
          tenant_id: string;
          work_order_id: string;
          price_book_item_id: string | null;
          name: string;
          quantity: number;
          unit_price: number;
          line_total: number;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order_line"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order_line"]["Row"], "tenant_id" | "work_order_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order_line"]["Row"]>;
        Relationships: [];
      };
      trade_invoice: {
        Row: {
          id: string;
          tenant_id: string;
          customer_id: string;
          work_order_id: string | null;
          invoice_number: string;
          status: "draft" | "sent" | "paid" | "void";
          subtotal: number;
          tax_rate: number;
          tax_amount: number;
          total: number;
          issued_on: string | null;
          due_on: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_invoice"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_invoice"]["Row"], "tenant_id" | "customer_id" | "invoice_number">;
        Update: Partial<Database["public"]["Tables"]["trade_invoice"]["Row"]>;
        Relationships: [];
      };
      trade_invoice_line: {
        Row: {
          id: string;
          tenant_id: string;
          invoice_id: string;
          name: string;
          quantity: number;
          unit_price: number;
          line_total: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_invoice_line"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_invoice_line"]["Row"], "tenant_id" | "invoice_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_invoice_line"]["Row"]>;
        Relationships: [];
      };
      trade_service_agreement: {
        Row: {
          id: string;
          tenant_id: string;
          customer_id: string;
          service_address_id: string | null;
          name: string;
          billing_amount: number;
          billing_interval: "monthly" | "quarterly" | "annual";
          visits_per_year: number;
          status: "active" | "paused" | "cancelled";
          start_on: string | null;
          next_visit_on: string | null;
          notes: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_service_agreement"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_service_agreement"]["Row"], "tenant_id" | "customer_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_service_agreement"]["Row"]>;
        Relationships: [];
      };
      trade_work_order_note: {
        Row: {
          id: string;
          tenant_id: string;
          work_order_id: string;
          author_user_id: string | null;
          note: string | null;
          photo_path: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order_note"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order_note"]["Row"], "tenant_id" | "work_order_id">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order_note"]["Row"]>;
        Relationships: [];
      };
      trade_work_order_time: {
        Row: {
          id: string;
          tenant_id: string;
          work_order_id: string;
          user_id: string | null;
          started_at: string;
          ended_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order_time"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order_time"]["Row"], "tenant_id" | "work_order_id">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order_time"]["Row"]>;
        Relationships: [];
      };
      trade_work_order_field_log: {
        Row: {
          id: string;
          tenant_id: string;
          work_order_id: string;
          user_id: string | null;
          entry_date: string;
          hours: number | null;
          travel_km: number | null;
          travel_minutes: number | null;
          note: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order_field_log"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order_field_log"]["Row"], "tenant_id" | "work_order_id">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order_field_log"]["Row"]>;
        Relationships: [];
      };
      trade_work_order_material: {
        Row: {
          id: string;
          tenant_id: string;
          work_order_id: string;
          user_id: string | null;
          entry_date: string;
          name: string;
          quantity: number;
          unit: string | null;
          note: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order_material"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order_material"]["Row"], "tenant_id" | "work_order_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order_material"]["Row"]>;
        Relationships: [];
      };
      trade_customer_equipment: {
        Row: {
          id: string;
          tenant_id: string;
          customer_id: string;
          service_address_id: string | null;
          work_order_id: string | null;
          equipment_type: string | null;
          make: string | null;
          model: string | null;
          serial: string | null;
          location_note: string | null;
          installed_on: string | null;
          notes: string | null;
          photo_path: string | null;
          condition: "good" | "monitor" | "needs_replacement" | null;
          needs_follow_up: boolean;
          follow_up_note: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_customer_equipment"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_customer_equipment"]["Row"], "tenant_id" | "customer_id">;
        Update: Partial<Database["public"]["Tables"]["trade_customer_equipment"]["Row"]>;
        Relationships: [];
      };
      trade_checklist_template: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          work_type: "service_call" | "project" | null;
          active: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_checklist_template"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_checklist_template"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["trade_checklist_template"]["Row"]>;
        Relationships: [];
      };
      trade_checklist_template_item: {
        Row: {
          id: string;
          tenant_id: string;
          template_id: string;
          label: string;
          position: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_checklist_template_item"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_checklist_template_item"]["Row"], "tenant_id" | "template_id" | "label">;
        Update: Partial<Database["public"]["Tables"]["trade_checklist_template_item"]["Row"]>;
        Relationships: [];
      };
      trade_work_order_task: {
        Row: {
          id: string;
          tenant_id: string;
          work_order_id: string;
          source_template_id: string | null;
          label: string;
          position: number;
          done: boolean;
          done_by: string | null;
          done_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["trade_work_order_task"]["Row"]> &
          Pick<Database["public"]["Tables"]["trade_work_order_task"]["Row"], "tenant_id" | "work_order_id" | "label">;
        Update: Partial<Database["public"]["Tables"]["trade_work_order_task"]["Row"]>;
        Relationships: [];
      };
      gc_rfi: {
        Row: {
          id: string;
          tenant_id: string;
          project_id: string;
          number: number;
          subject: string;
          question: string | null;
          status: "open" | "answered" | "closed";
          answer: string | null;
          due_on: string | null;
          created_by: string | null;
          answered_by: string | null;
          answered_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["gc_rfi"]["Row"]> &
          Pick<Database["public"]["Tables"]["gc_rfi"]["Row"], "tenant_id" | "project_id" | "number" | "subject">;
        Update: Partial<Database["public"]["Tables"]["gc_rfi"]["Row"]>;
        Relationships: [];
      };
      consultants: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["consultants"]["Row"]> & Pick<Database["public"]["Tables"]["consultants"]["Row"], "id" | "email" | "full_name">;
        Update: Partial<Database["public"]["Tables"]["consultants"]["Row"]>;
        Relationships: [];
      };
      consultant_access: {
        Row: {
          id: string;
          tenant_id: string;
          consultant_id: string | null;
          allowed: boolean;
          override_reason: string | null;
          override_condition: "court_order" | "ministry_order" | "ninety_day_dormancy" | null;
          override_expires_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["consultant_access"]["Row"]> & Pick<Database["public"]["Tables"]["consultant_access"]["Row"], "tenant_id">;
        Update: Partial<Database["public"]["Tables"]["consultant_access"]["Row"]>;
        Relationships: [];
      };
      consultant_audit_log: {
        Row: {
          id: string;
          tenant_id: string | null;
          consultant_id: string | null;
          action: string;
          metadata: Json;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["consultant_audit_log"]["Row"]> & Pick<Database["public"]["Tables"]["consultant_audit_log"]["Row"], "action">;
        Update: Partial<Database["public"]["Tables"]["consultant_audit_log"]["Row"]>;
        Relationships: [];
      };
      app_error: {
        Row: {
          id: string;
          tenant_id: string;
          signature: string;
          source: "client" | "sync" | "server";
          kind: string;
          message: string;
          stack: string | null;
          route: string | null;
          user_id: string | null;
          user_role: string | null;
          release: string | null;
          user_agent: string | null;
          context: Json;
          occurred_at: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["app_error"]["Row"]> &
          Pick<Database["public"]["Tables"]["app_error"]["Row"], "tenant_id" | "signature" | "source" | "kind" | "message">;
        Update: Partial<Database["public"]["Tables"]["app_error"]["Row"]>;
        Relationships: [];
      };
      app_error_signature: {
        Row: {
          id: string;
          tenant_id: string;
          signature: string;
          source: "client" | "sync" | "server";
          kind: string;
          sample_message: string;
          sample_route: string | null;
          first_seen_at: string;
          last_seen_at: string;
          occurrence_count: number;
          affected_user_count: number;
          severity: "critical" | "high" | "normal" | "low";
          triage_note: string | null;
          triage_model: string | null;
          triaged_at: string | null;
          notified_at: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["app_error_signature"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["app_error_signature"]["Row"],
            "tenant_id" | "signature" | "source" | "kind" | "sample_message" | "first_seen_at" | "last_seen_at"
          >;
        Update: Partial<Database["public"]["Tables"]["app_error_signature"]["Row"]>;
        Relationships: [];
      };
      tenant_audit_log: {
        Row: {
          id: string;
          tenant_id: string;
          actor_user_id: string | null;
          actor_role: string | null;
          action: string;
          entity_table: string | null;
          entity_id: string | null;
          metadata: Json;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["tenant_audit_log"]["Row"]> &
          Pick<Database["public"]["Tables"]["tenant_audit_log"]["Row"], "tenant_id" | "action">;
        Update: Partial<Database["public"]["Tables"]["tenant_audit_log"]["Row"]>;
        Relationships: [];
      };
      users: {
        Row: TenantScopedRow & {
          email: string;
          full_name: string;
          power_level: Database["public"]["Enums"]["power_level"];
          reach_type: Database["public"]["Enums"]["reach_type"];
          permission_profile_id: string | null;
          app_access: Database["public"]["Enums"]["app_access_level"];
          offline_sync_days: number;
          active: boolean;
          // Null means entered but never invited. Entering a worker sends nothing;
          // the company sends invitations when the people are ready for them.
          invite_sent_at: string | null;
          // Stamped by trigger from auth.users.email_confirmed_at.
          invite_accepted_at: string | null;
          // Resend's id for the latest invitation email; what /api/resend-webhook
          // matches delivery events on. Null for a copied link or no send yet.
          invite_email_id: string | null;
          invite_delivery_status: InviteDeliveryStatus | null;
          invite_delivery_detail: string | null;
          invite_delivery_status_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["users"]["Row"]> & Pick<Database["public"]["Tables"]["users"]["Row"], "id" | "tenant_id" | "email" | "full_name" | "power_level">;
        Update: Partial<Database["public"]["Tables"]["users"]["Row"]>;
        Relationships: [];
      };
      permission_profiles: {
        Row: TenantScopedRow & {
          name: string;
          power_ceiling: Database["public"]["Enums"]["power_level"];
          capabilities: Json;
          is_default: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["permission_profiles"]["Row"]> & Pick<Database["public"]["Tables"]["permission_profiles"]["Row"], "tenant_id" | "name" | "power_ceiling">;
        Update: Partial<Database["public"]["Tables"]["permission_profiles"]["Row"]>;
        Relationships: [];
      };
      locations: {
        Row: TenantScopedRow & {
          name: string;
          code: string | null;
          visibility_rule: string;
          start_date: string | null;
          default_for_new_workers: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["locations"]["Row"]> & Pick<Database["public"]["Tables"]["locations"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["locations"]["Row"]>;
        Relationships: [];
      };
      inventory_movement: {
        Row: InventoryMovementRow;
        Insert: Partial<InventoryMovementRow> &
          Pick<InventoryMovementRow, "tenant_id" | "item_id" | "qty" | "movement_type">;
        // The ledger is append-only. Update exists to satisfy the client's generic
        // signature; there is no grant behind it.
        Update: never;
        Relationships: [];
      };
      inventory_balance: {
        Row: InventoryBalanceRow;
        // Written only by the trigger on inventory_movement, never by a client.
        Insert: never;
        Update: never;
        Relationships: [];
      };
      inventory_transfer: {
        Row: InventoryTransferRow;
        Insert: Partial<InventoryTransferRow> &
          Pick<InventoryTransferRow, "tenant_id" | "from_location_id" | "to_location_id">;
        Update: Partial<InventoryTransferRow>;
        Relationships: [];
      };
      inventory_count: {
        Row: InventoryCountRow;
        // Written through record_inventory_count so the count row and its adjustment
        // movement share a transaction; a direct insert exists to satisfy the client's
        // generic signature but is not the supported path.
        Insert: Partial<InventoryCountRow> &
          Pick<InventoryCountRow, "tenant_id" | "item_id" | "location_id" | "counted_qty" | "expected_qty" | "delta">;
        Update: never;
        Relationships: [];
      };
      inventory_location: {
        Row: InventoryLocationRow;
        Insert: Partial<InventoryLocationRow> & Pick<InventoryLocationRow, "tenant_id" | "kind">;
        Update: Partial<InventoryLocationRow>;
        Relationships: [];
      };
      inventory_category: {
        Row: InventoryCategoryRow;
        Insert: Partial<InventoryCategoryRow> & Pick<InventoryCategoryRow, "tenant_id" | "name">;
        Update: Partial<InventoryCategoryRow>;
        Relationships: [];
      };
      supplier: {
        Row: SupplierRow;
        Insert: Partial<SupplierRow> & Pick<SupplierRow, "tenant_id" | "name">;
        Update: Partial<SupplierRow>;
        Relationships: [];
      };
      supplier_item: {
        Row: SupplierItemRow;
        Insert: Partial<SupplierItemRow> & Pick<SupplierItemRow, "tenant_id" | "supplier_id" | "item_id">;
        Update: Partial<SupplierItemRow>;
        Relationships: [];
      };
      purchase_order: {
        Row: PurchaseOrderRow;
        // number is assigned by trigger, so an insert leaves it out.
        Insert: Partial<PurchaseOrderRow> & Pick<PurchaseOrderRow, "tenant_id" | "title">;
        Update: Partial<PurchaseOrderRow>;
        Relationships: [];
      };
      purchase_order_line: {
        Row: PurchaseOrderLineRow;
        Insert: Partial<PurchaseOrderLineRow> &
          Pick<PurchaseOrderLineRow, "tenant_id" | "purchase_order_id" | "description" | "qty_ordered">;
        Update: Partial<PurchaseOrderLineRow>;
        Relationships: [];
      };
      purchase_approval_rule: {
        Row: PurchaseApprovalRuleRow;
        Insert: Partial<PurchaseApprovalRuleRow> & Pick<PurchaseApprovalRuleRow, "tenant_id" | "name">;
        Update: Partial<PurchaseApprovalRuleRow>;
        Relationships: [];
      };
      purchase_settings: {
        Row: PurchaseSettingsRow;
        Insert: Partial<PurchaseSettingsRow> & Pick<PurchaseSettingsRow, "tenant_id">;
        Update: Partial<PurchaseSettingsRow>;
        Relationships: [];
      };
      purchase_order_event: {
        Row: PurchaseOrderEventRow;
        Insert: Partial<PurchaseOrderEventRow> & Pick<PurchaseOrderEventRow, "tenant_id" | "purchase_order_id" | "action">;
        // The trail is append-only. Update exists to satisfy the client's generic
        // signature; there is no grant behind it.
        Update: never;
        Relationships: [];
      };
      purchase_receipt: {
        Row: PurchaseReceiptRow;
        // Written through receive_purchase_order, so a receipt and its movements share a
        // transaction.
        Insert: Partial<PurchaseReceiptRow> & Pick<PurchaseReceiptRow, "tenant_id" | "purchase_order_id">;
        Update: never;
        Relationships: [];
      };
      purchase_receipt_line: {
        Row: PurchaseReceiptLineRow;
        Insert: Partial<PurchaseReceiptLineRow> &
          Pick<PurchaseReceiptLineRow, "tenant_id" | "receipt_id" | "purchase_order_line_id" | "qty" | "unit_cost">;
        Update: never;
        Relationships: [];
      };
      maintenance_work_order: {
        Row: MaintenanceWorkOrderRow;
        // number is assigned by trigger, so an insert leaves it out.
        Insert: Partial<MaintenanceWorkOrderRow> & Pick<MaintenanceWorkOrderRow, "tenant_id" | "title">;
        Update: Partial<MaintenanceWorkOrderRow>;
        Relationships: [];
      };
      maintenance_work_order_task: {
        Row: MaintenanceWorkOrderTaskRow;
        Insert: Partial<MaintenanceWorkOrderTaskRow> &
          Pick<MaintenanceWorkOrderTaskRow, "tenant_id" | "work_order_id" | "title">;
        Update: Partial<MaintenanceWorkOrderTaskRow>;
        Relationships: [];
      };
      maintenance_work_order_labour: {
        Row: MaintenanceWorkOrderLabourRow;
        Insert: Partial<MaintenanceWorkOrderLabourRow> &
          Pick<MaintenanceWorkOrderLabourRow, "tenant_id" | "work_order_id" | "hours">;
        Update: Partial<MaintenanceWorkOrderLabourRow>;
        Relationships: [];
      };
      maintenance_work_order_part: {
        Row: MaintenanceWorkOrderPartRow;
        Insert: Partial<MaintenanceWorkOrderPartRow> &
          Pick<MaintenanceWorkOrderPartRow, "tenant_id" | "work_order_id" | "description" | "qty">;
        Update: Partial<MaintenanceWorkOrderPartRow>;
        Relationships: [];
      };
      maintenance_work_order_cost: {
        Row: MaintenanceWorkOrderCostRow;
        Insert: Partial<MaintenanceWorkOrderCostRow> &
          Pick<MaintenanceWorkOrderCostRow, "tenant_id" | "work_order_id" | "description" | "amount">;
        Update: Partial<MaintenanceWorkOrderCostRow>;
        Relationships: [];
      };
      maintenance_work_order_note: {
        Row: MaintenanceWorkOrderNoteRow;
        // The author and time are set by the database from the session.
        Insert: Partial<MaintenanceWorkOrderNoteRow> & Pick<MaintenanceWorkOrderNoteRow, "tenant_id" | "work_order_id" | "body">;
        Update: never;
        Relationships: [];
      };
      maintenance_work_order_event: {
        Row: MaintenanceWorkOrderEventRow;
        // Written only by the database functions; there is no direct insert path.
        Insert: never;
        Update: never;
        Relationships: [];
      };
      inventory_item: {
        Row: InventoryItemRow;
        Insert: Partial<InventoryItemRow> & Pick<InventoryItemRow, "tenant_id" | "name">;
        Update: Partial<InventoryItemRow>;
        Relationships: [];
      };
      equipment: {
        Row: TenantScopedRow & {
          action_metadata: Json;
          assigned_to: string | null;
          category: "vehicle" | "mobile_equipment" | "trailer" | "generator" | "compressor" | "light_tower" | "tool" | "other";
          created_by: string | null;
          current_meter: number | null;
          deleted_at: string | null;
          is_commercial: boolean;
          is_insulated: boolean | null;
          license_plate: string | null;
          location_id: string | null;
          make: string | null;
          model: string | null;
          name: string | null;
          notes: string | null;
          photo_ids: string[];
          purchase_date: string | null;
          status: "active" | "down" | "retired" | "sold";
          tank_spec: "tc406" | "tc407" | null;
          tracking_mode: "mileage" | "hours";
          unit_number: string;
          vin_or_serial: string | null;
          year: number | null;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment"]["Row"]> &
          Pick<Database["public"]["Tables"]["equipment"]["Row"], "tenant_id" | "unit_number" | "tracking_mode">;
        Update: Partial<Database["public"]["Tables"]["equipment"]["Row"]>;
        Relationships: [];
      };
      equipment_meter_log: {
        Row: TenantScopedRow & {
          action_metadata: Json;
          equipment_id: string;
          recorded_at: string;
          recorded_by: string | null;
          source: "manual" | "inspection" | "maintenance" | "eld";
          source_submission_id: string | null;
          value: number;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_meter_log"]["Row"]> &
          Pick<Database["public"]["Tables"]["equipment_meter_log"]["Row"], "tenant_id" | "equipment_id" | "value">;
        Update: Partial<Database["public"]["Tables"]["equipment_meter_log"]["Row"]>;
        Relationships: [];
      };
      dti_inspection: {
        Row: TenantScopedRow & {
          equipment_id: string;
          trailer_equipment_id: string | null;
          driver_user_id: string | null;
          province: "BC" | "AB" | "ON";
          schedule_no: number;
          inspection_type: "pre" | "post";
          odometer: number | null;
          location: string | null;
          overall_result: "clean" | "minor" | "major";
          out_of_service: boolean;
          out_of_service_cleared_at: string | null;
          out_of_service_cleared_by: string | null;
          signature_name: string | null;
          notes: string | null;
          source: "admin" | "worker" | "offline" | "import" | "form";
          completed_at: string;
          valid_until: string;
          created_by: string | null;
          // The pre-trip form submission this inspection was derived from. Null
          // for inspections keyed in before capture moved to forms.
          submission_id: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["dti_inspection"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["dti_inspection"]["Row"],
            "tenant_id" | "equipment_id" | "province" | "overall_result" | "valid_until"
          >;
        Update: Partial<Database["public"]["Tables"]["dti_inspection"]["Row"]>;
        Relationships: [];
      };
      dti_inspection_item: {
        Row: {
          id: string;
          tenant_id: string;
          inspection_id: string;
          item_no: number;
          item_label: string;
          status: "pass" | "minor" | "major";
          note: string | null;
          photo_path: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["dti_inspection_item"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["dti_inspection_item"]["Row"],
            "tenant_id" | "inspection_id" | "item_no" | "item_label" | "status"
          >;
        Update: Partial<Database["public"]["Tables"]["dti_inspection_item"]["Row"]>;
        Relationships: [];
      };
      equipment_maintenance_log: {
        Row: TenantScopedRow & {
          action_metadata: Json;
          attachment_ids: string[];
          cost: number | null;
          created_by: string | null;
          deleted_at: string | null;
          description: string | null;
          equipment_id: string;
          meter_at_service: number | null;
          performed_at: string;
          performed_by: string | null;
          title: string;
          type:
            | "oil_change"
            | "repair"
            | "inspection_service"
            | "tire"
            | "scheduled_service"
            | "unscheduled_repair"
            | "other";
          vendor: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_maintenance_log"]["Row"]> &
          Pick<Database["public"]["Tables"]["equipment_maintenance_log"]["Row"], "tenant_id" | "equipment_id" | "title">;
        Update: Partial<Database["public"]["Tables"]["equipment_maintenance_log"]["Row"]>;
        Relationships: [];
      };
      equipment_scheduled_service: {
        Row: TenantScopedRow & {
          action_metadata: Json;
          created_by: string | null;
          deleted_at: string | null;
          due_date: string | null;
          due_meter: number | null;
          window_start_meter: number | null;
          warn_meter: number | null;
          date_lead_days: number | null;
          meter_lead: number | null;
          equipment_id: string;
          interval_mode: "by_date" | "by_meter" | "both";
          is_active: boolean;
          last_completed_at: string | null;
          last_completed_meter: number | null;
          recurrence_unit: "meter" | "days" | "months" | null;
          recurrence_value: number | null;
          service_type: "oil_change" | "inspection" | "certification" | "registration" | "scheduled_maintenance" | "other";
          title: string;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_scheduled_service"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["equipment_scheduled_service"]["Row"],
            "tenant_id" | "equipment_id" | "interval_mode" | "title"
          >;
        Update: Partial<Database["public"]["Tables"]["equipment_scheduled_service"]["Row"]>;
        Relationships: [];
      };
      equipment_submission_link: {
        Row: TenantScopedRow & {
          action_metadata: Json;
          created_by: string | null;
          equipment_id: string;
          form_type: string | null;
          linked_at: string;
          link_source: "auto" | "manual";
          submission_id: string;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_submission_link"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["equipment_submission_link"]["Row"],
            "tenant_id" | "equipment_id" | "submission_id"
          >;
        Update: Partial<Database["public"]["Tables"]["equipment_submission_link"]["Row"]>;
        Relationships: [];
      };
      equipment_document: {
        Row: TenantScopedRow & {
          action_metadata: Json;
          attachment_ids: string[];
          certification_type_id: string | null;
          created_by: string | null;
          deleted_at: string | null;
          doc_type: "registration" | "insurance" | "cvip" | "permit" | "certification" | "other";
          equipment_id: string;
          /** NULL means the document does not expire; the attached file is the proof. */
          expiry_date: string | null;
          is_active: boolean;
          issued_date: string | null;
          reminder_lead_days: number;
          title: string;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_document"]["Row"]> &
          Pick<Database["public"]["Tables"]["equipment_document"]["Row"], "tenant_id" | "equipment_id" | "title">;
        Update: Partial<Database["public"]["Tables"]["equipment_document"]["Row"]>;
        Relationships: [];
      };
      document_intake: {
        Row: TenantScopedRow & {
          attempts: number;
          batch_id: string;
          claimed_at: string | null;
          confidence: number | null;
          content_sha256: string | null;
          contracted_driver_id: string | null;
          doc_type: string | null;
          equipment_id: string | null;
          error: string | null;
          extraction: Json;
          filed_at: string | null;
          filed_document_id: string | null;
          filed_record_id: string | null;
          mime_type: string | null;
          original_name: string;
          proposal: Json;
          review_reasons: string[];
          reviewed_by: string | null;
          size_bytes: number | null;
          status: "queued" | "reading" | "ready" | "needs_review" | "filed" | "skipped" | "failed";
          storage_path: string;
          subject: "unit" | "ticket";
          uploaded_by: string | null;
          worker_profile_id: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["document_intake"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["document_intake"]["Row"],
            "tenant_id" | "batch_id" | "storage_path" | "original_name"
          >;
        Update: Partial<Database["public"]["Tables"]["document_intake"]["Row"]>;
        Relationships: [];
      };
      equipment_certification_types: {
        Row: TenantScopedRow & {
          applies_by_default: boolean;
          default_interval_days: number | null;
          name: string;
          notes: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_certification_types"]["Row"]> &
          Pick<Database["public"]["Tables"]["equipment_certification_types"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["equipment_certification_types"]["Row"]>;
        Relationships: [];
      };
      equipment_certification_requirement: {
        Row: TenantScopedRow & {
          certification_type_id: string;
          created_by: string | null;
          equipment_id: string;
        };
        Insert: Partial<Database["public"]["Tables"]["equipment_certification_requirement"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["equipment_certification_requirement"]["Row"],
            "tenant_id" | "equipment_id" | "certification_type_id"
          >;
        Update: Partial<Database["public"]["Tables"]["equipment_certification_requirement"]["Row"]>;
        Relationships: [];
      };
      contracted_equipment: {
        Row: ContractedEquipmentRow;
        Insert: Partial<ContractedEquipmentRow> &
          Pick<ContractedEquipmentRow, "tenant_id" | "subcontractor_id" | "unit_number">;
        Update: Partial<ContractedEquipmentRow>;
        Relationships: [];
      };
      contracted_equipment_document: {
        Row: ContractedEquipmentDocumentRow;
        Insert: Partial<ContractedEquipmentDocumentRow> &
          Pick<
            ContractedEquipmentDocumentRow,
            "tenant_id" | "contracted_equipment_id" | "doc_type" | "title"
          >;
        Update: Partial<ContractedEquipmentDocumentRow>;
        Relationships: [];
      };
      contracted_equipment_certification_requirement: {
        Row: ContractedEquipmentCertificationRequirementRow;
        Insert: Partial<ContractedEquipmentCertificationRequirementRow> &
          Pick<
            ContractedEquipmentCertificationRequirementRow,
            "tenant_id" | "contracted_equipment_id" | "certification_type_id"
          >;
        Update: Partial<ContractedEquipmentCertificationRequirementRow>;
        Relationships: [];
      };
      contracted_driver: {
        Row: ContractedDriverRow;
        Insert: Partial<ContractedDriverRow> &
          Pick<ContractedDriverRow, "tenant_id" | "subcontractor_id" | "full_name">;
        Update: Partial<ContractedDriverRow>;
        Relationships: [];
      };
      contracted_driver_certification: {
        Row: ContractedDriverCertificationRow;
        Insert: Partial<ContractedDriverCertificationRow> &
          Pick<ContractedDriverCertificationRow, "tenant_id" | "contracted_driver_id" | "name">;
        Update: Partial<ContractedDriverCertificationRow>;
        Relationships: [];
      };
      contracted_driver_document: {
        Row: ContractedDriverDocumentRow;
        Insert: Partial<ContractedDriverDocumentRow> &
          Pick<
            ContractedDriverDocumentRow,
            "tenant_id" | "contracted_driver_id" | "doc_type" | "title" | "attachment_path"
          >;
        Update: Partial<ContractedDriverDocumentRow>;
        Relationships: [];
      };
      contracted_driver_observation: {
        Row: ContractedDriverObservationRow;
        Insert: Partial<ContractedDriverObservationRow> &
          Pick<
            ContractedDriverObservationRow,
            "tenant_id" | "contracted_driver_id" | "observation_type" | "title" | "observed_on" | "outcome"
          >;
        Update: Partial<ContractedDriverObservationRow>;
        Relationships: [];
      };
      co_project: {
        Row: CoProjectRow;
        Insert: Partial<CoProjectRow> & Pick<CoProjectRow, "tenant_id" | "name">;
        Update: Partial<CoProjectRow>;
        Relationships: [];
      };
      change_order: {
        Row: ChangeOrderRow;
        Insert: Partial<ChangeOrderRow> &
          Pick<ChangeOrderRow, "tenant_id" | "project_id" | "number" | "title">;
        Update: Partial<ChangeOrderRow>;
        Relationships: [];
      };
      change_order_line: {
        Row: ChangeOrderLineRow;
        Insert: Partial<ChangeOrderLineRow> &
          Pick<ChangeOrderLineRow, "tenant_id" | "change_order_id" | "description">;
        Update: Partial<ChangeOrderLineRow>;
        Relationships: [];
      };
      change_order_markup: {
        Row: ChangeOrderMarkupRow;
        Insert: Partial<ChangeOrderMarkupRow> &
          Pick<ChangeOrderMarkupRow, "tenant_id" | "change_order_id" | "label">;
        Update: Partial<ChangeOrderMarkupRow>;
        Relationships: [];
      };
      change_order_approval: {
        Row: ChangeOrderApprovalRow;
        Insert: Partial<ChangeOrderApprovalRow> &
          Pick<ChangeOrderApprovalRow, "tenant_id" | "change_order_id" | "decision">;
        Update: Partial<ChangeOrderApprovalRow>;
        Relationships: [];
      };
      change_order_attachment: {
        Row: ChangeOrderAttachmentRow;
        Insert: Partial<ChangeOrderAttachmentRow> &
          Pick<ChangeOrderAttachmentRow, "tenant_id" | "change_order_id" | "file_name" | "storage_path">;
        Update: Partial<ChangeOrderAttachmentRow>;
        Relationships: [];
      };
      field_ticket: {
        Row: FieldTicketRow;
        Insert: Partial<FieldTicketRow> & Pick<FieldTicketRow, "tenant_id" | "title">;
        Update: Partial<FieldTicketRow>;
        Relationships: [];
      };
      transport_driver: {
        Row: TransportDriverRow;
        Insert: Partial<TransportDriverRow> & Pick<TransportDriverRow, "tenant_id" | "full_name">;
        Update: Partial<TransportDriverRow>;
        Relationships: [];
      };
      transport_document: {
        Row: TransportDocumentRow;
        Insert: Partial<TransportDocumentRow> &
          Pick<TransportDocumentRow, "tenant_id" | "registry_key" | "slot_key" | "scope" | "title">;
        Update: Partial<TransportDocumentRow>;
        Relationships: [];
      };
      transport_medical_record: {
        Row: TransportMedicalRecordRow;
        Insert: Partial<TransportMedicalRecordRow> &
          Pick<TransportMedicalRecordRow, "tenant_id" | "driver_id" | "title">;
        Update: Partial<TransportMedicalRecordRow>;
        Relationships: [];
      };
      transport_duty_status_event: {
        Row: TransportDutyStatusEventRow;
        Insert: Partial<TransportDutyStatusEventRow> &
          Pick<TransportDutyStatusEventRow, "tenant_id" | "driver_id" | "status" | "started_at">;
        Update: Partial<TransportDutyStatusEventRow>;
        Relationships: [];
      };
      eld_connection: {
        Row: EldConnectionRow;
        Insert: Partial<EldConnectionRow> & Pick<EldConnectionRow, "tenant_id" | "provider">;
        Update: Partial<EldConnectionRow>;
        Relationships: [];
      };
      eld_connection_secret: {
        Row: EldConnectionSecretRow;
        Insert: Partial<EldConnectionSecretRow> & Pick<EldConnectionSecretRow, "connection_id" | "tenant_id">;
        Update: Partial<EldConnectionSecretRow>;
        Relationships: [];
      };
      eld_driver_link: {
        Row: EldDriverLinkRow;
        Insert: Partial<EldDriverLinkRow> &
          Pick<EldDriverLinkRow, "tenant_id" | "provider" | "external_driver_id">;
        Update: Partial<EldDriverLinkRow>;
        Relationships: [];
      };
      eld_driver_profile: {
        Row: EldDriverProfileRow;
        Insert: Partial<EldDriverProfileRow> &
          Pick<EldDriverProfileRow, "tenant_id" | "provider" | "external_driver_id">;
        Update: Partial<EldDriverProfileRow>;
        Relationships: [];
      };
      eld_driver_event: {
        Row: EldDriverEventRow;
        Insert: Partial<EldDriverEventRow> &
          Pick<EldDriverEventRow, "tenant_id" | "provider" | "driver_id" | "event_type" | "occurred_at">;
        Update: Partial<EldDriverEventRow>;
        Relationships: [];
      };
      eld_driver_performance: {
        Row: EldDriverPerformanceRow;
        Insert: Partial<EldDriverPerformanceRow> &
          Pick<EldDriverPerformanceRow, "tenant_id" | "provider" | "external_driver_id">;
        Update: Partial<EldDriverPerformanceRow>;
        Relationships: [];
      };
      eld_vehicle_link: {
        Row: EldVehicleLinkRow;
        Insert: Partial<EldVehicleLinkRow> &
          Pick<EldVehicleLinkRow, "tenant_id" | "provider" | "external_vehicle_id">;
        Update: Partial<EldVehicleLinkRow>;
        Relationships: [];
      };
      eld_device: {
        Row: EldDeviceRow;
        Insert: Partial<EldDeviceRow> &
          Pick<EldDeviceRow, "tenant_id" | "provider" | "external_vehicle_id">;
        Update: Partial<EldDeviceRow>;
        Relationships: [];
      };
      eld_vehicle_event: {
        Row: EldVehicleEventRow;
        Insert: Partial<EldVehicleEventRow> &
          Pick<EldVehicleEventRow, "tenant_id" | "provider" | "equipment_id" | "event_type" | "occurred_at">;
        Update: Partial<EldVehicleEventRow>;
        Relationships: [];
      };
      user_locations: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string;
          location_id: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["user_locations"]["Row"]> &
          Pick<Database["public"]["Tables"]["user_locations"]["Row"], "tenant_id" | "user_id" | "location_id">;
        Update: Partial<Database["public"]["Tables"]["user_locations"]["Row"]>;
        Relationships: [];
      };
      visitors: {
        Row: TenantScopedRow & {
          location_id: string;
          full_name: string;
          organization: string | null;
          visit_reason: string;
          signed_in_at: string;
          signed_out_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["visitors"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["visitors"]["Row"],
            "tenant_id" | "location_id" | "full_name" | "visit_reason"
          >;
        Update: Partial<Database["public"]["Tables"]["visitors"]["Row"]>;
        Relationships: [];
      };
      worker_time_cards: {
        Row: TenantScopedRow & {
          clocked_in_at: string;
          clocked_out_at: string | null;
          location_id: string;
          note: string | null;
          worker_user_id: string;
        };
        Insert: Partial<Database["public"]["Tables"]["worker_time_cards"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["worker_time_cards"]["Row"],
            "tenant_id" | "worker_user_id" | "location_id"
          >;
        Update: Partial<Database["public"]["Tables"]["worker_time_cards"]["Row"]>;
        Relationships: [];
      };
      worker_profiles: {
        Row: TenantScopedRow & {
          user_id: string;
          photo_path: string | null;
          title: string | null;
          phone: string | null;
          employee_number: string | null;
          hired_on: string | null;
          emergency_contacts: Json;
        };
        Insert: Partial<Database["public"]["Tables"]["worker_profiles"]["Row"]> &
          Pick<Database["public"]["Tables"]["worker_profiles"]["Row"], "tenant_id" | "user_id">;
        Update: Partial<Database["public"]["Tables"]["worker_profiles"]["Row"]>;
        Relationships: [];
      };
      certification_types: {
        Row: TenantScopedRow & {
          name: string;
          expires: boolean;
          /** Every active worker is expected to hold this one. See 20260815000000. */
          is_mandatory: boolean;
          /**
           * What kind of record this type holds. Employee screens read tickets only;
           * orientations and site access exist for contracted drivers. Everything that
           * existed before 20260826010000 is a ticket.
           */
          category: CertificationCategory;
        };
        Insert: Partial<Database["public"]["Tables"]["certification_types"]["Row"]> &
          Pick<Database["public"]["Tables"]["certification_types"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["certification_types"]["Row"]>;
        Relationships: [];
      };
      certifications: {
        Row: TenantScopedRow & {
          worker_profile_id: string;
          certification_type_id: string | null;
          name: string;
          issued_on: string | null;
          expires_on: string | null;
          attachment_path: string | null;
          // Identifier that belongs with the credential, such as a terminal badge
          // or rack PIN. Mirrors contracted_driver_certification.detail so a site
          // badge reads the same whether the holder is an employee or a
          // contractor's driver. Added by migration worker_certification_detail.
          detail: string | null;
          // Set by the certifications_flag_worker_change trigger when a worker adds
          // or renews their own ticket; cleared by an administrator's Verify or
          // Reject. Added by migration certification_worker_review.
          review_status: "awaiting_check" | "verified" | null;
          review_kind: "new" | "renewal" | null;
          review_submitted_at: string | null;
          review_submitted_by: string | null;
          review_previous_attachment_path: string | null;
          review_previous_issued_on: string | null;
          review_previous_expires_on: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["certifications"]["Row"]> &
          Pick<Database["public"]["Tables"]["certifications"]["Row"], "tenant_id" | "worker_profile_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["certifications"]["Row"]>;
        Relationships: [];
      };
      lists: {
        Row: TenantScopedRow & {
          name: string;
          include_other: boolean;
          used_in_forms_count: number;
          created_by: string | null;
        };
        Insert: Partial<TenantScopedRow & { created_by: string | null; include_other: boolean; name: string; used_in_forms_count: number }> & {
          name: string;
          tenant_id: string;
        };
        Update: Partial<TenantScopedRow & { created_by: string | null; include_other: boolean; name: string; used_in_forms_count: number }>;
        Relationships: [];
      };
      list_items: {
        Row: TenantScopedRow & {
          list_id: string;
          parent_id: string | null;
          label: string;
          sort_order: number;
          active: boolean;
        };
        Insert: Partial<TenantScopedRow & { active: boolean; label: string; list_id: string; parent_id: string | null; sort_order: number }> & {
          label: string;
          list_id: string;
          tenant_id: string;
        };
        Update: Partial<TenantScopedRow & { active: boolean; label: string; list_id: string; parent_id: string | null; sort_order: number }>;
        Relationships: [];
      };
      forms: {
        Row: TenantScopedRow & {
          name: string;
          code: string;
          description: string | null;
          status: string;
          is_private: boolean;
          app_menu_visible: boolean;
          allow_duplicates: boolean;
          use_item_data_in_analytics: boolean;
          import_detected_text: string | null;
          import_detected_fields: Json;
          created_by: string | null;
          cor_element: number | null;
          cor_element_key: string | null;
          cor_tracked: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["forms"]["Row"]> & Pick<Database["public"]["Tables"]["forms"]["Row"], "tenant_id" | "name" | "code">;
        Update: Partial<Database["public"]["Tables"]["forms"]["Row"]>;
        Relationships: [];
      };
      form_sections: {
        Row: TenantScopedRow & {
          form_id: string;
          title: string;
          sort_order: number;
          collapsible: boolean;
          repeatable: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["form_sections"]["Row"]> &
          Pick<Database["public"]["Tables"]["form_sections"]["Row"], "tenant_id" | "form_id" | "title">;
        Update: Partial<Database["public"]["Tables"]["form_sections"]["Row"]>;
        Relationships: [];
      };
      form_items: {
        Row: TenantScopedRow & {
          form_id: string;
          section_id: string;
          field_type: string;
          label: string;
          helper_text: string | null;
          required: boolean;
          flaggable: boolean;
          settings: Json;
          sort_order: number;
        };
        Insert: Partial<Database["public"]["Tables"]["form_items"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["form_items"]["Row"],
            "tenant_id" | "form_id" | "section_id" | "field_type" | "label"
          >;
        Update: Partial<Database["public"]["Tables"]["form_items"]["Row"]>;
        Relationships: [];
      };
      resources: {
        Row: TenantScopedRow & {
          section_id: string | null;
          name: string;
          storage_path: string;
          mime_type: string | null;
          dcn: string | null;
          search_text: string | null;
          body_text: string | null;
          version: string;
          sort_order: number;
          uploaded_by: string | null;
          cor_element: number | null;
          cor_element_key: string | null;
          cor_tracked: boolean;
          review_date: string | null;
          review_interval_months: number | null;
          reminder_lead_days: number;
        };
        Insert: Partial<Database["public"]["Tables"]["resources"]["Row"]> &
          Pick<Database["public"]["Tables"]["resources"]["Row"], "tenant_id" | "name" | "storage_path">;
        Update: Partial<Database["public"]["Tables"]["resources"]["Row"]>;
        Relationships: [];
      };
      resource_sections: {
        Row: TenantScopedRow & {
          name: string;
          sort_order: number;
        };
        Insert: Partial<Database["public"]["Tables"]["resource_sections"]["Row"]> &
          Pick<Database["public"]["Tables"]["resource_sections"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["resource_sections"]["Row"]>;
        Relationships: [];
      };
      document_control_register: {
        Row: TenantScopedRow & {
          document_type: string;
          source_table: string;
          source_id: string;
          dcn: string;
          version: string;
          revision_notes: string | null;
          active: boolean;
          approval_status: string;
          approved_by: string | null;
          approved_at: string | null;
          revision_of_id: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["document_control_register"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["document_control_register"]["Row"],
            "tenant_id" | "document_type" | "source_table" | "source_id" | "dcn"
          >;
        Update: Partial<Database["public"]["Tables"]["document_control_register"]["Row"]>;
        Relationships: [];
      };
      submissions: {
        Row: TenantScopedRow & {
          form_id: string;
          location_id: string | null;
          submitted_by: string | null;
          status: string;
          source_device_id: string | null;
          signed_device_id: string | null;
          sync_state: string;
          submitted_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["submissions"]["Row"]> & Pick<Database["public"]["Tables"]["submissions"]["Row"], "tenant_id" | "form_id">;
        Update: Partial<Database["public"]["Tables"]["submissions"]["Row"]>;
        Relationships: [];
      };
      submission_values: {
        Row: TenantScopedRow & {
          submission_id: string;
          form_item_id: string;
          value: Json;
        };
        Insert: Partial<Database["public"]["Tables"]["submission_values"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["submission_values"]["Row"],
            "tenant_id" | "submission_id" | "form_item_id" | "value"
          >;
        Update: Partial<Database["public"]["Tables"]["submission_values"]["Row"]>;
        Relationships: [];
      };
      signatures: {
        Row: {
          id: string;
          tenant_id: string;
          submission_id: string;
          signer_user_id: string | null;
          signer_name: string;
          signature_path: string;
          signed_at: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["signatures"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["signatures"]["Row"],
            "tenant_id" | "submission_id" | "signer_name" | "signature_path"
          >;
        Update: Partial<Database["public"]["Tables"]["signatures"]["Row"]>;
        Relationships: [];
      };
      submission_photos: {
        Row: TenantScopedRow & {
          submission_id: string;
          form_item_id: string | null;
          storage_path: string | null;
          local_dexie_id: string | null;
          caption: string | null;
          captured_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["submission_photos"]["Row"]> &
          Pick<Database["public"]["Tables"]["submission_photos"]["Row"], "tenant_id" | "submission_id">;
        Update: Partial<Database["public"]["Tables"]["submission_photos"]["Row"]>;
        Relationships: [];
      };
      follow_ups: {
        Row: TenantScopedRow & {
          parent_submission_id: string | null;
          form_item_id: string | null;
          assigned_to: string | null;
          title: string;
          description: string | null;
          status: string;
          due_at: string | null;
          completed_at: string | null;
          photo_path: string | null;
          signoff_by: string | null;
          signoff_at: string | null;
          equipment_id: string | null;
          /** The maintenance work order raised for this action, when the maintenance module is on. */
          maintenance_work_order_id: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["follow_ups"]["Row"]> &
          Pick<Database["public"]["Tables"]["follow_ups"]["Row"], "tenant_id" | "title">;
        Update: Partial<Database["public"]["Tables"]["follow_ups"]["Row"]>;
        Relationships: [];
      };
      workflows: {
        Row: TenantScopedRow & {
          name: string;
          enabled: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["workflows"]["Row"]> &
          Pick<Database["public"]["Tables"]["workflows"]["Row"], "tenant_id" | "name">;
        Update: Partial<Database["public"]["Tables"]["workflows"]["Row"]>;
        Relationships: [];
      };
      workflow_steps: {
        Row: TenantScopedRow & {
          workflow_id: string;
          form_id: string | null;
          assignee_type: string;
          assignee_user_id: string | null;
          sort_order: number;
        };
        Insert: Partial<Database["public"]["Tables"]["workflow_steps"]["Row"]> &
          Pick<Database["public"]["Tables"]["workflow_steps"]["Row"], "tenant_id" | "workflow_id">;
        Update: Partial<Database["public"]["Tables"]["workflow_steps"]["Row"]>;
        Relationships: [];
      };
      workflow_conditions: {
        Row: TenantScopedRow & {
          workflow_step_id: string;
          source_form_id: string | null;
          source_item_id: string | null;
          comparator: string;
          expected_value: Json;
          next_step_id: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["workflow_conditions"]["Row"]> &
          Pick<Database["public"]["Tables"]["workflow_conditions"]["Row"], "tenant_id" | "workflow_step_id" | "comparator">;
        Update: Partial<Database["public"]["Tables"]["workflow_conditions"]["Row"]>;
        Relationships: [];
      };
      workflow_runs: {
        Row: {
          id: string;
          tenant_id: string;
          workflow_id: string;
          location_id: string | null;
          status: string;
          started_by: string | null;
          created_at: string;
          completed_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["workflow_runs"]["Row"]> &
          Pick<Database["public"]["Tables"]["workflow_runs"]["Row"], "tenant_id" | "workflow_id">;
        Update: Partial<Database["public"]["Tables"]["workflow_runs"]["Row"]>;
        Relationships: [];
      };
      workflow_run_steps: {
        Row: TenantScopedRow & {
          workflow_run_id: string;
          workflow_step_id: string;
          assigned_to: string | null;
          submission_id: string | null;
          status: string;
          due_at: string | null;
          completed_at: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["workflow_run_steps"]["Row"]> &
          Pick<
            Database["public"]["Tables"]["workflow_run_steps"]["Row"],
            "tenant_id" | "workflow_run_id" | "workflow_step_id"
          >;
        Update: Partial<Database["public"]["Tables"]["workflow_run_steps"]["Row"]>;
        Relationships: [];
      };
      schedules: {
        Row: TenantScopedRow & {
          name: string;
          form_id: string | null;
          location_id: string | null;
          assignee_id: string | null;
          recurrence_rule: string;
          next_due_at: string | null;
          active: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["schedules"]["Row"]> &
          Pick<Database["public"]["Tables"]["schedules"]["Row"], "tenant_id" | "name" | "recurrence_rule">;
        Update: Partial<Database["public"]["Tables"]["schedules"]["Row"]>;
        Relationships: [];
      };
      scheduled_tasks: {
        Row: TenantScopedRow & {
          schedule_id: string;
          assigned_to: string | null;
          due_at: string;
          completed_submission_id: string | null;
          status: string;
        };
        Insert: Partial<Database["public"]["Tables"]["scheduled_tasks"]["Row"]> & Pick<Database["public"]["Tables"]["scheduled_tasks"]["Row"], "tenant_id" | "schedule_id" | "due_at">;
        Update: Partial<Database["public"]["Tables"]["scheduled_tasks"]["Row"]>;
        Relationships: [];
      };
      auto_share_recipients: {
        Row: TenantScopedRow & {
          location_id: string | null;
          name: string;
          recipient_type: string;
          email: string | null;
          phone: string | null;
          active: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["auto_share_recipients"]["Row"]> &
          Pick<Database["public"]["Tables"]["auto_share_recipients"]["Row"], "tenant_id" | "name" | "recipient_type">;
        Update: Partial<Database["public"]["Tables"]["auto_share_recipients"]["Row"]>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          tenant_id: string;
          user_id: string | null;
          submission_id: string | null;
          title: string;
          body: string;
          channel: string;
          recipient_name: string | null;
          recipient_contact: string | null;
          recipient_type: string | null;
          delivery_attempts: number;
          delivery_status: string;
          delivery_error: string | null;
          delivered_at: string | null;
          failed_at: string | null;
          last_delivery_attempt_at: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notifications"]["Row"]> &
          Pick<Database["public"]["Tables"]["notifications"]["Row"], "tenant_id" | "title" | "body">;
        Update: Partial<Database["public"]["Tables"]["notifications"]["Row"]>;
        Relationships: [];
      };
      company_settings: {
        Row: TenantScopedRow & {
          company_name: string;
          address: string | null;
          phone: string | null;
          timezone: string;
          logo_path: string | null;
          company_id: string | null;
          dcn_company_prefix: string | null;
          dcn_include_revision: boolean;
          dcn_include_source_code: boolean;
          dcn_include_year: boolean;
          dcn_sequence_padding: number;
          integrations: Json;
          maintenance_contact_user_id: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["company_settings"]["Row"]> &
          Pick<Database["public"]["Tables"]["company_settings"]["Row"], "tenant_id" | "company_name">;
        Update: Partial<Database["public"]["Tables"]["company_settings"]["Row"]>;
        Relationships: [];
      };
      print_settings: {
        Row: TenantScopedRow & {
          footer_note: string;
          header_option: "company_info_only" | "company_info_and_logo" | "logo_only";
          logo_placement: "left" | "right";
          prepared_by_label: string;
          show_printed_at: boolean;
        };
        Insert: Partial<Database["public"]["Tables"]["print_settings"]["Row"]> &
          Pick<Database["public"]["Tables"]["print_settings"]["Row"], "tenant_id">;
        Update: Partial<Database["public"]["Tables"]["print_settings"]["Row"]>;
        Relationships: [];
      };
    } & {
      [Table in Exclude<
        TenantScopedTable,
        | "users"
        | "permission_profiles"
        | "locations"
        | "equipment"
        | "equipment_meter_log"
        | "equipment_maintenance_log"
        | "equipment_scheduled_service"
        | "equipment_submission_link"
        | "equipment_document"
        | "user_locations"
        | "visitors"
        | "worker_time_cards"
        | "worker_profiles"
        | "certification_types"
        | "certifications"
        | "forms"
        | "form_sections"
        | "form_items"
        | "resource_sections"
        | "resources"
        | "document_control_register"
        | "submissions"
        | "submission_values"
        | "signatures"
        | "submission_photos"
        | "follow_ups"
        | "workflows"
        | "workflow_steps"
        | "workflow_conditions"
        | "workflow_runs"
        | "workflow_run_steps"
        | "schedules"
        | "scheduled_tasks"
        | "auto_share_recipients"
        | "notifications"
        | "company_settings"
        | "print_settings"
      >]: {
        Row: TenantScopedRow & Record<string, Json | undefined>;
        Insert: Partial<TenantScopedRow> & { tenant_id: string } & Record<string, Json | undefined>;
        Update: Partial<TenantScopedRow> & Record<string, Json | undefined>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      // Whether this deployment will still accept a self-signup, i.e. whether it has
      // no company yet. Callable by anon on purpose: the login page has to ask
      // before anybody has signed in. See migration 20260817000000.
      self_signup_available: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: {
      app_access_level: "no_access" | "app_access" | "admin_access" | "super_admin_access";
      power_level: "consultant" | "super_admin" | "admin" | "manager" | "supervisor" | "worker";
      reach_type: "all_locations" | "specific_locations";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
