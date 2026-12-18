'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ============ 1. roles ============
    await queryInterface.createTable('roles', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      name: { type: Sequelize.STRING, allowNull: false, unique: true },
      label: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      basePermissions: { type: Sequelize.ARRAY(Sequelize.STRING), defaultValue: [] },
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
      sortOrder: { type: Sequelize.INTEGER, defaultValue: 0 },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.addIndex('roles', ['isActive', 'sortOrder'], { name: 'roles_active_sort' });

    // ============ 2. permissions ============
    await queryInterface.createTable('permissions', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      name: { type: Sequelize.STRING, allowNull: false, unique: true },
      label: { type: Sequelize.STRING, allowNull: false },
      category: { type: Sequelize.STRING, allowNull: false },
      scope: {
        type: Sequelize.ENUM(
          'all', 'own', 'children', 'my_classes',
          'field', 'grade', 'workshop', 'course', 'building', 'semester'
        ),
        allowNull: true
      },
      restrictedTo: { type: Sequelize.ARRAY(Sequelize.STRING), allowNull: true, defaultValue: null },
      allowOverride: { type: Sequelize.BOOLEAN, defaultValue: true },
      isSensitive: { type: Sequelize.BOOLEAN, defaultValue: false },
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
      sortOrder: { type: Sequelize.INTEGER, defaultValue: 0 },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.addIndex('permissions', ['category'], { name: 'permissions_category' });
    await queryInterface.addIndex('permissions', ['isActive'], { name: 'permissions_is_active' });

    // ============ 3. sub_roles ============
    await queryInterface.createTable('sub_roles', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      roleId: {
        type: Sequelize.UUID, allowNull: false,
        references: { model: 'roles', key: 'id' },
        onDelete: 'RESTRICT', onUpdate: 'CASCADE'
      },
      name: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      permissions: { type: Sequelize.ARRAY(Sequelize.STRING), defaultValue: [] },
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
      sortOrder: { type: Sequelize.INTEGER, defaultValue: 0 },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.addIndex('sub_roles', ['roleId', 'name'], {
      unique: true, name: 'sub_roles_role_name_unique'
    });
    await queryInterface.addIndex('sub_roles', ['roleId', 'isActive', 'sortOrder'], {
      name: 'sub_roles_role_active_sort'
    });

    // ============ 4. user_roles ============
    await queryInterface.createTable('user_roles', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID, allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE', onUpdate: 'CASCADE'
      },
      roleId: {
        type: Sequelize.UUID, allowNull: false,
        references: { model: 'roles', key: 'id' },
        onDelete: 'RESTRICT', onUpdate: 'CASCADE'
      },
      subRoleId: {
        type: Sequelize.UUID, allowNull: true,
        references: { model: 'sub_roles', key: 'id' },
        onDelete: 'SET NULL', onUpdate: 'CASCADE'
      },
      context: { type: Sequelize.JSONB, allowNull: true, defaultValue: null },
      startDate: { type: Sequelize.STRING, allowNull: true },
      endDate: { type: Sequelize.STRING, allowNull: true },
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
      notes: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.addIndex('user_roles', ['userId', 'isActive'], { name: 'user_roles_user_active' });
    await queryInterface.addIndex('user_roles', ['roleId'], { name: 'user_roles_role' });
    await queryInterface.addIndex('user_roles', ['subRoleId'], { name: 'user_roles_subrole' });
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX "user_roles_user_role_subrole_active_unique"
      ON "user_roles" ("userId", "roleId", "subRoleId")
      WHERE "isActive" = true
    `);

    // ============ 5. audit_logs ============
    await queryInterface.createTable('audit_logs', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true, allowNull: false },
      userId: {
        type: Sequelize.UUID, allowNull: true,
        references: { model: 'users', key: 'id' },
        onDelete: 'SET NULL', onUpdate: 'CASCADE'
      },
      action: { type: Sequelize.STRING, allowNull: false },
      entityType: { type: Sequelize.STRING, allowNull: true },
      entityId: { type: Sequelize.UUID, allowNull: true },
      oldValues: { type: Sequelize.JSONB, allowNull: true },
      newValues: { type: Sequelize.JSONB, allowNull: true },
      ipAddress: { type: Sequelize.STRING, allowNull: true },
      userAgent: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false }
    });
    await queryInterface.addIndex('audit_logs', ['userId', 'createdAt'], { name: 'audit_logs_user_created' });
    await queryInterface.addIndex('audit_logs', ['action', 'createdAt'], { name: 'audit_logs_action_created' });

    console.log('✅ ۵ جدول RBAC ساخته شد');
  },

  async down(queryInterface) {
    await queryInterface.dropTable('audit_logs');
    await queryInterface.dropTable('user_roles');
    await queryInterface.dropTable('sub_roles');
    await queryInterface.dropTable('permissions');
    await queryInterface.dropTable('roles');
    try { await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_permissions_scope"'); } catch (e) {}
  }
};