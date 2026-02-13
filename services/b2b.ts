/**
 * B2B Enterprise Service
 * 
 * Multi-location management for:
 * - Restaurant chains
 * - Property management companies
 * - Medical facilities
 * - Fleet operators
 * - Commercial cleaning services
 */

import { getSupabaseClient } from '@/template';

const supabase = getSupabaseClient();

export interface Organization {
  id: string;
  name: string;
  type: 'restaurant' | 'property' | 'medical' | 'fleet' | 'office' | 'other';
  locationCount: number;
  subscriptionTier: 'trial' | 'basic' | 'professional' | 'enterprise';
  billingEmail: string;
  monthlyPrice: number;
  createdAt: string;
}

export interface Location {
  id: string;
  organizationId: string;
  name: string;
  address: string;
  managerName: string;
  managerEmail: string;
  itemCount: number;
  lastActivity: string;
  complianceScore: number;
}

export interface TeamMember {
  id: string;
  userId: string;
  organizationId: string;
  locationId?: string;
  role: 'owner' | 'admin' | 'manager' | 'member';
  permissions: string[];
  addedAt: string;
}

// ============================================================================
// Organization Management
// ============================================================================

export async function createOrganization(data: {
  name: string;
  type: Organization['type'];
  billingEmail: string;
  ownerId: string;
}): Promise<{ success: boolean; organizationId?: string; error?: string }> {
  try {
    const { data: org, error } = await supabase
      .from('organizations')
      .insert({
        name: data.name,
        type: data.type,
        billing_email: data.billingEmail,
        owner_id: data.ownerId,
        subscription_tier: 'trial',
        monthly_price: 0,
        location_count: 0,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error || !org) {
      return { success: false, error: String(error) };
    }

    // Create owner team member
    await supabase.from('team_members').insert({
      user_id: data.ownerId,
      organization_id: org.id,
      role: 'owner',
      permissions: ['all'],
      added_at: new Date().toISOString(),
    });

    return { success: true, organizationId: org.id };
  } catch (error) {
    console.error('Failed to create organization:', error);
    return { success: false, error: String(error) };
  }
}

export async function getOrganization(organizationId: string): Promise<Organization | null> {
  try {
    const { data, error } = await supabase
      .from('organizations')
      .select('*')
      .eq('id', organizationId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      name: data.name,
      type: data.type,
      locationCount: data.location_count || 0,
      subscriptionTier: data.subscription_tier,
      billingEmail: data.billing_email,
      monthlyPrice: data.monthly_price || 0,
      createdAt: data.created_at,
    };
  } catch (error) {
    console.error('Failed to get organization:', error);
    return null;
  }
}

// ============================================================================
// Location Management
// ============================================================================

export async function addLocation(data: {
  organizationId: string;
  name: string;
  address: string;
  managerName: string;
  managerEmail: string;
}): Promise<{ success: boolean; locationId?: string; error?: string }> {
  try {
    const { data: location, error } = await supabase
      .from('locations')
      .insert({
        organization_id: data.organizationId,
        name: data.name,
        address: data.address,
        manager_name: data.managerName,
        manager_email: data.managerEmail,
        item_count: 0,
        compliance_score: 100,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error || !location) {
      return { success: false, error: String(error) };
    }

    // Update organization location count
    await supabase.rpc('increment_location_count', { org_id: data.organizationId });

    return { success: true, locationId: location.id };
  } catch (error) {
    console.error('Failed to add location:', error);
    return { success: false, error: String(error) };
  }
}

export async function getLocations(organizationId: string): Promise<Location[]> {
  try {
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map(loc => ({
      id: loc.id,
      organizationId: loc.organization_id,
      name: loc.name,
      address: loc.address,
      managerName: loc.manager_name,
      managerEmail: loc.manager_email,
      itemCount: loc.item_count || 0,
      lastActivity: loc.last_activity || loc.created_at,
      complianceScore: loc.compliance_score || 100,
    }));
  } catch (error) {
    console.error('Failed to get locations:', error);
    return [];
  }
}

// ============================================================================
// Team Management
// ============================================================================

export async function inviteTeamMember(data: {
  organizationId: string;
  email: string;
  role: TeamMember['role'];
  locationId?: string;
  invitedBy: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    // Create pending invitation
    await supabase.from('team_invitations').insert({
      organization_id: data.organizationId,
      email: data.email,
      role: data.role,
      location_id: data.locationId,
      invited_by: data.invitedBy,
      status: 'pending',
      created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    });

    // TODO: Send invitation email (integrate with email service)

    return { success: true };
  } catch (error) {
    console.error('Failed to invite team member:', error);
    return { success: false, error: String(error) };
  }
}

export async function getTeamMembers(organizationId: string): Promise<TeamMember[]> {
  try {
    const { data, error } = await supabase
      .from('team_members')
      .select(`
        *,
        user_profiles (username, email)
      `)
      .eq('organization_id', organizationId);

    if (error || !data) {
      return [];
    }

    return data.map(member => ({
      id: member.id,
      userId: member.user_id,
      organizationId: member.organization_id,
      locationId: member.location_id,
      role: member.role,
      permissions: member.permissions || [],
      addedAt: member.added_at,
    }));
  } catch (error) {
    console.error('Failed to get team members:', error);
    return [];
  }
}

// ============================================================================
// Compliance Reporting
// ============================================================================

export async function generateComplianceReport(locationId: string): Promise<{
  score: number;
  items: Array<{
    name: string;
    lastCleaned: string;
    status: 'compliant' | 'warning' | 'overdue';
  }>;
}> {
  try {
    const { data, error } = await supabase
      .from('garage_items')
      .select('name, last_cleaned, next_due')
      .eq('location_id', locationId);

    if (error || !data) {
      return { score: 100, items: [] };
    }

    const now = Date.now();
    const items = data.map(item => {
      const nextDue = new Date(item.next_due).getTime();
      const daysDiff = (nextDue - now) / (1000 * 60 * 60 * 24);

      let status: 'compliant' | 'warning' | 'overdue';
      if (daysDiff < 0) status = 'overdue';
      else if (daysDiff < 7) status = 'warning';
      else status = 'compliant';

      return {
        name: item.name,
        lastCleaned: item.last_cleaned,
        status,
      };
    });

    const compliantCount = items.filter(i => i.status === 'compliant').length;
    const score = items.length > 0 ? Math.round((compliantCount / items.length) * 100) : 100;

    return { score, items };
  } catch (error) {
    console.error('Failed to generate compliance report:', error);
    return { score: 0, items: [] };
  }
}

// ============================================================================
// Subscription Management
// ============================================================================

const PRICING_TIERS = {
  trial: { price: 0, locations: 1 },
  basic: { price: 99, locations: 3 },
  professional: { price: 299, locations: 10 },
  enterprise: { price: 999, locations: 999 },
};

export async function upgradeSubscription(
  organizationId: string,
  tier: Organization['subscriptionTier']
): Promise<{ success: boolean; error?: string }> {
  try {
    const pricing = PRICING_TIERS[tier];

    await supabase
      .from('organizations')
      .update({
        subscription_tier: tier,
        monthly_price: pricing.price,
        updated_at: new Date().toISOString(),
      })
      .eq('id', organizationId);

    return { success: true };
  } catch (error) {
    console.error('Failed to upgrade subscription:', error);
    return { success: false, error: String(error) };
  }
}
