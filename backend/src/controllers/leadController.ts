import axios from 'axios';
import { Request, Response } from 'express';
import { GEOGRAPHIC_TIERS, INDUSTRY_CATEGORIES, GLOBAL_EXCLUSIONS } from '../config/apolloConstants';
import Lead from '../models/Lead';
import { Parser } from 'json2csv';

const APOLLO_SEARCH_URL = 'https://api.apollo.io/v1/mixed_people/search';
const APOLLO_MATCH_URL = 'https://api.apollo.io/v1/people/match';

export const searchLeads = async (req: Request, res: Response) => {
  try {
    const { tier, category, page = 1 } = req.body;
    const apiKey = process.env.APOLLO_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'Apollo API Key not configured' });
    }

    // Map UI Tiers/Categories to Apollo Parameters
    const locations = tier ? GEOGRAPHIC_TIERS[tier as keyof typeof GEOGRAPHIC_TIERS] : [];
    const keywords = category ? INDUSTRY_CATEGORIES[category as keyof typeof INDUSTRY_CATEGORIES] : [];

    // Build Apollo Request Body
    const apolloData = {
      api_key: apiKey,
      person_locations: locations,
      q_organization_keyword_tags: keywords,
      organization_not_keyword_tags: GLOBAL_EXCLUSIONS,
      page: page,
      display_mode: "regular"
    };

    const response = await axios.post(APOLLO_SEARCH_URL, apolloData);
    
    // Process results to exclude emails in Discovery mode
    const sanitizedPeople = response.data.people.map((person: any) => ({
      apollo_id: person.id,
      name: person.name,
      title: person.title,
      company: person.organization?.name || 'Unknown',
      location: `${person.city || ''}, ${person.state || ''}, ${person.country || ''}`.trim().replace(/^,|,$/g, ''),
    }));

    res.json({
      leads: sanitizedPeople,
      total_entries: response.data.pagination.total_entries,
      total_pages: response.data.pagination.total_pages
    });

  } catch (error: any) {
    console.error('Apollo Search Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch leads from Apollo' });
  }
};

export const saveLead = async (req: Request, res: Response) => {
  try {
    const { apollo_id, name, title, company, location, tier, category } = req.body;
    const apiKey = process.env.APOLLO_API_KEY;

    // 1. Check if Lead already exists in DB
    const existingLead = await Lead.findOne({ apollo_id });
    if (existingLead) {
      return res.json({ lead: existingLead, source: 'database', cost: 0 });
    }

    // 2. If not, call Apollo Match API (Cost: 1 Credit)
    if (!apiKey) {
      return res.status(500).json({ error: 'Apollo API Key not configured' });
    }

    const matchResponse = await axios.post(APOLLO_MATCH_URL, {
      api_key: apiKey,
      id: apollo_id
    });

    const person = matchResponse.data.person;
    
    // 3. Save to DB
    const newLead = new Lead({
      apollo_id,
      name,
      title,
      company,
      location,
      email: person?.email || 'Not Found',
      tier,
      category
    });

    await newLead.save();

    res.json({ lead: newLead, source: 'apollo', cost: 1 });

  } catch (error: any) {
    console.error('Lead Save Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to save lead' });
  }
};

export const getLibraryLeads = async (req: Request, res: Response) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.json(leads);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch library' });
  }
};

export const exportLeads = async (req: Request, res: Response) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    
    const fields = ['name', 'title', 'company', 'location', 'email', 'category', 'tier', 'createdAt'];
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(leads);

    res.header('Content-Type', 'text/csv');
    res.attachment('sm-marine-leads.csv');
    return res.send(csv);

  } catch (error) {
    console.error('Export Error:', error);
    res.status(500).json({ error: 'Failed to export CSV' });
  }
};
