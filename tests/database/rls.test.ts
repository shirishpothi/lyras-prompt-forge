import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { createClient } from '@supabase/supabase-js';

// Test configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Create clients for different access levels
const adminClient = createClient(supabaseUrl, serviceRoleKey);
const anonClient = createClient(supabaseUrl, anonKey);

describe('Row Level Security (RLS) Policies', () => {
  let testUser1: any;
  let testUser2: any;
  let user1Client: any;
  let user2Client: any;

  beforeAll(async () => {
    // Create test users
    const { data: user1Data, error: user1Error } = await adminClient.auth.admin.createUser({
      email: 'test-user-1@example.com',
      password: 'test-password-123',
      email_confirm: true,
    });

    const { data: user2Data, error: user2Error } = await adminClient.auth.admin.createUser({
      email: 'test-user-2@example.com',
      password: 'test-password-123',
      email_confirm: true,
    });

    if (user1Error || user2Error) {
      throw new Error(`Failed to create test users: ${user1Error?.message || user2Error?.message}`);
    }

    testUser1 = user1Data.user;
    testUser2 = user2Data.user;

    // Create authenticated clients for each user
    user1Client = createClient(supabaseUrl, anonKey);
    user2Client = createClient(supabaseUrl, anonKey);

    // Sign in the test users
    await user1Client.auth.signInWithPassword({
      email: 'test-user-1@example.com',
      password: 'test-password-123',
    });

    await user2Client.auth.signInWithPassword({
      email: 'test-user-2@example.com',
      password: 'test-password-123',
    });
  });

  afterAll(async () => {
    // Clean up test users
    if (testUser1) {
      await adminClient.auth.admin.deleteUser(testUser1.id);
    }
    if (testUser2) {
      await adminClient.auth.admin.deleteUser(testUser2.id);
    }
  });

  beforeEach(async () => {
    // Clean up any existing analysis_history records for test users
    await adminClient
      .from('analysis_history')
      .delete()
      .in('user_id', [testUser1?.id, testUser2?.id]);
  });

  describe('analysis_history table RLS', () => {
    it('should allow users to insert their own records', async () => {
      const testRecord = {
        user_id: testUser1.id,
        original_prompt: 'Test prompt',
        enhanced_prompt: 'Enhanced test prompt',
        explanation: 'Test explanation',
        title: 'Test Analysis',
      };

      const { data, error } = await user1Client
        .from('analysis_history')
        .insert(testRecord)
        .select()
        .single();

      expect(error).toBeNull();
      expect(data).toBeTruthy();
      expect(data.user_id).toBe(testUser1.id);
    });

    it('should prevent users from inserting records for other users', async () => {
      const testRecord = {
        user_id: testUser2.id, // User 1 trying to insert for User 2
        original_prompt: 'Test prompt',
        enhanced_prompt: 'Enhanced test prompt',
        explanation: 'Test explanation',
        title: 'Test Analysis',
      };

      const { data, error } = await user1Client
        .from('analysis_history')
        .insert(testRecord);

      expect(error).toBeTruthy();
      expect(error?.message).toContain('new row violates row-level security policy');
    });

    it('should allow users to view only their own records', async () => {
      // Insert records for both users using admin client
      await adminClient.from('analysis_history').insert([
        {
          user_id: testUser1.id,
          original_prompt: 'User 1 prompt',
          enhanced_prompt: 'User 1 enhanced',
          explanation: 'User 1 explanation',
        },
        {
          user_id: testUser2.id,
          original_prompt: 'User 2 prompt',
          enhanced_prompt: 'User 2 enhanced',
          explanation: 'User 2 explanation',
        },
      ]);

      // User 1 should only see their own record
      const { data: user1Data, error: user1Error } = await user1Client
        .from('analysis_history')
        .select('*');

      expect(user1Error).toBeNull();
      expect(user1Data).toHaveLength(1);
      expect(user1Data[0].user_id).toBe(testUser1.id);

      // User 2 should only see their own record
      const { data: user2Data, error: user2Error } = await user2Client
        .from('analysis_history')
        .select('*');

      expect(user2Error).toBeNull();
      expect(user2Data).toHaveLength(1);
      expect(user2Data[0].user_id).toBe(testUser2.id);
    });

    it('should allow users to update only their own records', async () => {
      // Insert a record for user 1
      const { data: insertedRecord } = await adminClient
        .from('analysis_history')
        .insert({
          user_id: testUser1.id,
          original_prompt: 'Original prompt',
          enhanced_prompt: 'Original enhanced',
          explanation: 'Original explanation',
        })
        .select()
        .single();

      // User 1 should be able to update their own record
      const { data, error } = await user1Client
        .from('analysis_history')
        .update({ title: 'Updated Title' })
        .eq('id', insertedRecord.id)
        .select()
        .single();

      expect(error).toBeNull();
      expect(data.title).toBe('Updated Title');

      // User 2 should not be able to update user 1's record
      const { data: updateData, error: updateError } = await user2Client
        .from('analysis_history')
        .update({ title: 'Malicious Update' })
        .eq('id', insertedRecord.id);

      expect(updateError).toBeNull(); // No error, but no rows affected
      expect(updateData).toHaveLength(0); // No rows updated
    });

    it('should allow users to delete only their own records', async () => {
      // Insert records for both users
      const { data: user1Record } = await adminClient
        .from('analysis_history')
        .insert({
          user_id: testUser1.id,
          original_prompt: 'User 1 prompt',
          enhanced_prompt: 'User 1 enhanced',
          explanation: 'User 1 explanation',
        })
        .select()
        .single();

      const { data: user2Record } = await adminClient
        .from('analysis_history')
        .insert({
          user_id: testUser2.id,
          original_prompt: 'User 2 prompt',
          enhanced_prompt: 'User 2 enhanced',
          explanation: 'User 2 explanation',
        })
        .select()
        .single();

      // User 1 should be able to delete their own record
      const { error: deleteOwnError } = await user1Client
        .from('analysis_history')
        .delete()
        .eq('id', user1Record.id);

      expect(deleteOwnError).toBeNull();

      // User 1 should not be able to delete user 2's record
      const { data: deleteOtherData, error: deleteOtherError } = await user1Client
        .from('analysis_history')
        .delete()
        .eq('id', user2Record.id);

      expect(deleteOtherError).toBeNull(); // No error, but no rows affected
      expect(deleteOtherData).toHaveLength(0); // No rows deleted
    });

    it('should prevent anonymous users from accessing records', async () => {
      // Insert a record using admin client
      await adminClient.from('analysis_history').insert({
        user_id: testUser1.id,
        original_prompt: 'Test prompt',
        enhanced_prompt: 'Test enhanced',
        explanation: 'Test explanation',
      });

      // Anonymous client should not be able to read records
      const { data, error } = await anonClient
        .from('analysis_history')
        .select('*');

      expect(data).toHaveLength(0); // Should return empty array due to RLS
    });

    it('should automatically set updated_at timestamp on updates', async () => {
      // Insert a record
      const { data: insertedRecord } = await adminClient
        .from('analysis_history')
        .insert({
          user_id: testUser1.id,
          original_prompt: 'Test prompt',
          enhanced_prompt: 'Test enhanced',
          explanation: 'Test explanation',
        })
        .select()
        .single();

      const originalUpdatedAt = insertedRecord.updated_at;

      // Wait a moment to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Update the record
      const { data: updatedRecord } = await user1Client
        .from('analysis_history')
        .update({ title: 'Updated Title' })
        .eq('id', insertedRecord.id)
        .select()
        .single();

      expect(new Date(updatedRecord.updated_at).getTime()).toBeGreaterThan(
        new Date(originalUpdatedAt).getTime()
      );
    });
  });
});
