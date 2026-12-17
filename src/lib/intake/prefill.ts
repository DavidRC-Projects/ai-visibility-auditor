export type IntakePrefill = {
  businessName?: string;
  website?: string;
  industry?: string;
  location?: string;
  serviceFocus?: string;
  freeScanId?: string;
};

export function intakePrefillFromSearchParams(params: {
  upgrade?: string;
  businessName?: string;
  website?: string;
  industry?: string;
  location?: string;
  serviceFocus?: string;
  freeScanId?: string;
}): IntakePrefill | undefined {
  if (params.upgrade !== "1") {
    return undefined;
  }
  return {
    businessName: params.businessName,
    website: params.website,
    industry: params.industry,
    location: params.location,
    serviceFocus: params.serviceFocus,
    freeScanId: params.freeScanId,
  };
}