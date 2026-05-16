import { Response } from 'express';
import { AuthenticatedRequest, LeadStatus, LeadSource, PaginationQuery } from '../types';
import { Lead } from '../models/Lead';

export const createLead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, status, source, notes } = req.body;

    const lead = await Lead.create({
      name,
      email,
      status: status || 'New',
      source,
      notes,
      createdBy: req.user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      data: { lead },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create lead.' });
  }
};

export const getLeads = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const {
      page = '1',
      limit = '10',
      search,
      status,
      source,
      sort = 'latest',
    } = req.query as PaginationQuery;

    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter: Record<string, unknown> = {};

    if (status) filter.status = status as LeadStatus;
    if (source) filter.source = source as LeadSource;

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Sales users can only see their own leads
    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const sortOrder = sort === 'oldest' ? 1 : -1;

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('createdBy', 'name email')
        .sort({ createdAt: sortOrder })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Lead.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Leads fetched successfully',
      data: { leads },
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch leads.' });
  }
};

export const getLead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const filter: Record<string, unknown> = { _id: id };

    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const lead = await Lead.findOne(filter).populate('createdBy', 'name email');

    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Lead fetched successfully',
      data: { lead },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch lead.' });
  }
};

export const updateLead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const filter: Record<string, unknown> = { _id: id };

    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const lead = await Lead.findOneAndUpdate(
      filter,
      { ...req.body },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found or access denied.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Lead updated successfully',
      data: { lead },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update lead.' });
  }
};

export const deleteLead = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const filter: Record<string, unknown> = { _id: id };

    // Only admin can delete any lead; sales can only delete their own
    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const lead = await Lead.findOneAndDelete(filter);

    if (!lead) {
      res.status(404).json({ success: false, message: 'Lead not found or access denied.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete lead.' });
  }
};

export const exportLeadsCSV = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};

    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const leads = await Lead.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const csvHeader = 'Name,Email,Status,Source,Notes,Created At\n';
    const csvRows = leads.map((lead) => {
      const name = `"${lead.name.replace(/"/g, '""')}"`;
      const email = `"${lead.email}"`;
      const status = `"${lead.status}"`;
      const source = `"${lead.source}"`;
      const notes = `"${(lead.notes || '').replace(/"/g, '""')}"`;
      const createdAt = `"${new Date(lead.createdAt).toISOString()}"`;
      return `${name},${email},${status},${source},${notes},${createdAt}`;
    });

    const csv = csvHeader + csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
    res.status(200).send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to export leads.' });
  }
};

export const getLeadStats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const filter: Record<string, unknown> = {};

    if (req.user?.role === 'sales') {
      filter.createdBy = req.user.id;
    }

    const [statusStats, sourceStats, total] = await Promise.all([
      Lead.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Lead.aggregate([
        { $match: filter },
        { $group: { _id: '$source', count: { $sum: 1 } } },
      ]),
      Lead.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      message: 'Stats fetched',
      data: { total, statusStats, sourceStats },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
  }
};
