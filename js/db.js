// ============================================================
//  Supabase Database Helper
//  Handles all data submissions from the user-facing website
// ============================================================

const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Save a new member registration (from Join Now modal)
 */
async function saveMember(data) {
    const { error } = await _supabase.from('members').insert([{
        name:           data.name,
        phone:          data.phone,
        email:          data.email || null,
        plan:           data.plan,
        plan_type:      data.type,
        goal:           data.goal || null,
        price:          data.price || null,
        payment_status: 'Pending'
    }]);
    if (error) {
        console.error('Supabase member insert error:', error.message);
        return false;
    }
    return true;
}

/**
 * Save a contact enquiry (from Contact section form)
 */
async function saveEnquiry(data) {
    const { error } = await _supabase.from('enquiries').insert([{
        name:     data.name,
        email:    data.email || null,
        phone:    data.phone || null,
        interest: data.interest || null,
        message:  data.message,
        status:   'New'
    }]);
    if (error) {
        console.error('Supabase enquiry insert error:', error.message);
        return false;
    }
    return true;
}
